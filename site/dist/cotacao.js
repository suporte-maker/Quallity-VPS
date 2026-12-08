export function digitsPhone(value) {
  let d=value.replace(/\D/g,'');
  if(d.startsWith('55') && (d.length===12 || d.length===13)) d=d.slice(2);
  return d.slice(0,11);
}
export function formatPhone(value) {
  const d=digitsPhone(value);if(!d)return '';
  if(d.length<3)return '('+d;
  const main=d.slice(2),split=main.length>8?5:4;
  return '('+d.slice(0,2)+') '+main.slice(0,split)+(main.length>split?'-'+main.slice(split):'');
}
const cleanCnpj = value=>value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,14);
export function formatCnpj(value) {
  const s=cleanCnpj(value);return [[0,2,''],[2,5,'.'],[5,8,'.'],[8,12,'/'],[12,14,'-']]
    .map(([a,b,p])=>s.length>a?p+s.slice(a,b):'').join('');
}
export function validCnpj(value) {
  const s=cleanCnpj(value);if(!/^[0-9A-Z]{12}\d{2}$/.test(s) || /^(.)\1+$/.test(s))return false;
  const digit=part=>{const sum=[...part].reduce((n,c,i)=>n+(c.charCodeAt(0)-48)*((part.length-i-1)%8+2),0);return String(sum%11<2?0:11-sum%11);};
  return digit(s.slice(0,12))===s[12] && digit(s.slice(0,13))===s[13];
}
export function bindMask(input,format,validate,message) {
  function apply(){
    const raw=input.value, pos=input.selectionStart??raw.length;
    const transformed=format(raw);const count=raw.slice(pos).replace(/[^\da-z]/gi,'').length;
    let caret=transformed.length,remaining=count;
    while(caret>0 && remaining>0){if(/[\da-z]/i.test(transformed[--caret]))remaining--;}
    if(raw!==transformed){input.value=transformed;input.setSelectionRange(caret,caret);}
    input.setCustomValidity(!transformed || validate(transformed)?'':message);
  }
  input.addEventListener('input',apply);input.addEventListener('change',apply);return apply;
}
export function messageLink(broker, kind, fields) {
  const greeting=broker.tratamento==='corretora'?'Olá, corretora ':broker.tratamento==='corretor'?'Olá, corretor ':'Olá, ';
  const lines=[greeting+broker.nome+'!','Gostaria de uma cotação de plano de saúde da Quallity para '+(kind==='pj'?'minha empresa.':'pessoa física.'),'',...Array.from(fields,([k,v])=>k+': '+String(v).trim()),'','Podemos conversar sobre as opções?'];
  const url=new URL('https://wa.me/'+broker.telefone);url.searchParams.set('text',lines.join('\n'));return url.href;
}
async function portal(){
  const res=await fetch('/api/portal',{cache:'no-store',headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('Serviço indisponível');
  return res.json();
}
export function initQuote(){
  const forms=[...document.querySelectorAll('.quote')], cards=[...document.querySelectorAll('[data-escolha]')];
  const query=new URLSearchParams(location.search);
  const interest={ambulatorial:'Ambulatorial',completo:'Completo',odontologico:'Odontológico'}[query.get('plano')];
  const status=document.querySelector('.quote-status');
  for(const btn of cards)btn.onclick=()=>{
    for(const other of cards)other.setAttribute('aria-pressed',String(other===btn));
    for(const form of forms){form.hidden=form.dataset.profile!==btn.dataset.escolha;if(!form.hidden)form.querySelector('h3').focus({preventScroll:true});}
    status.textContent='';
  };
  for(const form of forms){
    const tel=form.elements.Telefone,cnpj=form.elements.CNPJ;
    if(interest)form.elements.Modalidade.value=interest;
    const masks=[bindMask(tel,formatPhone,v=>/^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(digitsPhone(v)),'Informe o telefone brasileiro com DDD.')];
    if(cnpj)masks.push(bindMask(cnpj,formatCnpj,validCnpj,'Confira o CNPJ e os dois dígitos verificadores.'));
    form.onsubmit=async e=>{
      e.preventDefault();masks.forEach(fn=>fn());if(!form.reportValidity())return;
      const btn=form.querySelector('[type=submit]');btn.disabled=true;status.textContent='Consultando o plantão…';
      try {const {broker}=await portal();if(!broker || !/^55\d{10,11}$/.test(broker.telefone))throw Error();
        location.assign(messageLink(broker,form.dataset.profile,new FormData(form)));status.textContent='';
      } catch {status.textContent='Não foi possível consultar o plantão. Seus dados continuam aqui. Tente novamente.';}finally{btn.disabled=false;}
    };
  }
}
