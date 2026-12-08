import {arteDoBanner,linkBanner,nomeBanner} from '/destaques.js';
import { bindMask, digitsPhone, formatPhone } from '/cotacao.js';
const $=s=>document.querySelector(s);
const status=message=>{$('#status').textContent=message;};
const element=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
let user,team,accounts=[],editing=null,token=new URLSearchParams(location.hash.slice(1)).get('convite');
if(token)history.replaceState(null,'',location.pathname+location.search);
async function api(path,method='GET',data){
  const options={method,cache:'no-store',credentials:'same-origin'};
  if(data){options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(data);}
  return response(await fetch('/api/gestao/'+path,options));
}
async function response(res){
  let result;try{result=await res.json();}catch{throw Error('O serviço de gestão está indisponível.');}
  if(res.status===401 && user){user=null;await showAccess(false);}
  if(!res.ok){const err=Error(result.erro || 'Não foi possível concluir a operação.');err.stale=res.status===409;throw err;}return result;
}
function run(node,fn){
  return async e=>{e?.preventDefault();const btn=node.tagName==='FORM'?node.querySelector('button:not([type=button])'):node;
    btn.disabled=true;status('');try{await fn();}catch(err){if(err.stale&&user){try{await refresh();}catch{}}status(err.message);}finally{btn.disabled=false;}};
}
function button(label,fn){const b=element('button',label);b.type='button';b.onclick=run(b,fn);return b;}
function values(form){return Object.fromEntries(new FormData(form));}
function showAccess(owner){
  const activate=Boolean(token || owner);
  $('#access').hidden=false;$('#panel').hidden=true;$('#logout').hidden=true;
  $('#activation').hidden=!activate;$('#login').hidden=activate;$('#owner-access').hidden=activate;
  $('#access-intro').textContent=activate?'Defina sua senha pessoal para acessar o painel.':'Entre com a conta cadastrada pela administração.';
}
async function boot(){
  const me=await api('me');user=me.user;
  if(token || (me.ownerIdentity && new URLSearchParams(location.search).has('proprietario'))){showAccess(me.ownerIdentity);status('');return;}
  if(!user){showAccess(false);status('');return;}
  $('#access').hidden=true;$('#panel').hidden=false;$('#logout').hidden=false;
  $('#identity').replaceChildren(document.createTextNode(user.nome+' '),element('span',user.papel==='admin'?'Administrador total':'Editor','tag'));
  $('[data-tab=usuarios]').hidden=user.papel!=='admin';await refresh();status('');
}
const login=$('#login'),activation=$('#activation');
login.onsubmit=run(login,async()=>{await api('login','POST',values(login));login.reset();await boot();});
activation.onsubmit=run(activation,async()=>{const data=values(activation);if(data.senha!==data.confirmacao)throw Error('As senhas precisam ser iguais.');
  await api('ativar','POST',{senha:data.senha,token});token=null;history.replaceState(null,'',location.pathname);activation.reset();await boot();});
$('#logout').onclick=run($('#logout'),async()=>{await api('sair','POST');location.replace('/gestao/');});
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const tab of document.querySelectorAll('[data-tab]')){tab.setAttribute('aria-pressed',String(tab===b));$('#'+tab.dataset.tab).hidden=tab!==b;}status('');};
function record(name,description){
  const row=element('article','','record'),copy=element('div',''),actions=element('div','','actions');copy.append(element('strong',name),element('small',description));row.append(copy,actions);return {row,copy,actions};
}
const bf=$('#broker'),phone=bf.elements.telefone;
const checkPhone=bindMask(phone,formatPhone,v=>/^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(digitsPhone(v)),'Informe um WhatsApp com DDD.');
function clearBroker(){editing=null;bf.reset();phone.setCustomValidity('');$('#broker-title').textContent='Cadastrar corretor';$('#cancel-edit').hidden=true;}
$('#cancel-edit').onclick=clearBroker;
function renderBrokers(){
  $('#brokers').replaceChildren(...team.corretores.map(c=>{
    const {row,copy,actions}=record(c.nome,[formatPhone(c.telefone),c.email].filter(Boolean).join(' · '));if(c.atual)copy.append(element('span','Em plantão','duty'));
    else actions.append(button('Colocar de plantão',async()=>{if(!confirm('Direcionar as cotações deste mês para '+c.nome+'?'))return;const previous=team.escala.find(s=>s.mes===team.mesAtual);await api('escala','POST',{mes:team.mesAtual,id:c.id,anterior:previous?.corretor||null});await refresh();status('Plantão atualizado.');}));
    actions.append(button('Editar',()=>{editing=c.id;bf.elements.nome.value=c.nome;phone.value=formatPhone(c.telefone);bf.elements.email.value=c.email || '';bf.elements.tratamento.value=c.tratamento;$('#broker-title').textContent='Editar corretor';$('#cancel-edit').hidden=false;bf.elements.nome.focus();}));
    if(!c.atual)actions.append(button('Remover',async()=>{if(!confirm('Remover '+c.nome+' da lista?'))return;await api('remover-corretor','POST',{id:c.id});clearBroker();await refresh();status('Corretor removido.');}));return row;
  }));
}
bf.onsubmit=run(bf,async()=>{checkPhone();if(!bf.reportValidity())return;const d=values(bf);await api('corretor','POST',{...d,id:editing,telefone:'55'+digitsPhone(d.telefone)});clearBroker();await refresh();status('Corretor salvo.');});
async function webp(file){
  if(!file || file.size>12*1024*1024 || !['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Escolha um JPG, PNG ou WebP de até 12 MB.');
  const img=new Image(),url=URL.createObjectURL(file);img.src=url;
  try{await img.decode();const scale=Math.min(1,2560/img.naturalWidth,1600/img.naturalHeight);const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84));if(blob?.type!=='image/webp'||blob.size>2500000)throw Error('Use uma imagem menor ou outro navegador para converter em WebP.');return blob;
  }finally{URL.revokeObjectURL(url);}
}
const sf=$('#schedule'),month=sf.elements.mes,person=sf.elements.corretor;
function monthLabel(m){
  return new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-01T12:00:00Z'));
}
function chooseMonth(m){
  month.value=m;const entry=team.escala.find(s=>s.mes===m);person.value=entry?.corretor||'';
}
month.onchange=()=>chooseMonth(month.value);
function renderScale(){
  const selectedMonth=month.value||team.mesAtual;
  month.min=team.mesAtual;person.replaceChildren(new Option('Selecione o corretor',''),...team.corretores.map(c=>new Option(c.nome,c.id)));
  chooseMonth(selectedMonth);
  const rows=[...team.escala].reverse();
  $('#schedule-list').replaceChildren(...rows.map(s=>{
    const state=s.mes<team.mesAtual?'Encerrado':s.mes===team.mesAtual?'Em andamento':'Programado';
    const d=new Date(s.mes+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+1,0);
    const {row,copy,actions}=record(monthLabel(s.mes),s.nome+' · Do dia 1 ao dia '+d.getUTCDate());copy.append(element('span',state,'tag'));
    if(s.mes>=team.mesAtual)actions.append(button('Editar mês',()=>{chooseMonth(s.mes);person.focus();}));
    if(s.mes>team.mesAtual)actions.append(button('Cancelar programação',async()=>{
      if(!confirm('Cancelar o plantão de '+s.nome+' em '+monthLabel(s.mes)+'? O último responsável continuará atendendo.'))return;
      await api('cancelar-escala','POST',{mes:s.mes,anterior:s.corretor});await refresh();status('Programação cancelada.');
    }));return row;
  }));
}
sf.onsubmit=run(sf,async()=>{
  const mes=month.value,id=person.value,existing=team.escala.find(s=>s.mes===mes);
  if(existing?.corretor===id){status('Esta programação já está salva.');return;}
  if(existing&&!confirm('Substituir '+existing.nome+' em '+monthLabel(mes)+'?'))return;
  await api('escala','POST',{mes,id,anterior:existing?.corretor||null});await refresh();status('Plantão de '+monthLabel(mes)+' salvo.');
});
const bannerForm=$('#banner-form'),fields=bannerForm.elements,preview=$('#banner-preview');
let editingBanner=null,restoreArt=false,previewObject=null;
function discardPreview(){if(previewObject)URL.revokeObjectURL(previewObject);previewObject=null;}
function updateBannerFormat(){
  const imageOnly=fields.formato.value==='imagem';
  for(const group of [$('#banner-textos'),$('#banner-botoes')]){
    group.hidden=imageOnly;
    for(const field of group.querySelectorAll('input,textarea'))field.disabled=imageOnly;
  }
  $('#banner-destino').hidden=!imageOnly;
  fields.destino.disabled=!imageOnly;fields.destino.required=imageOnly;
  fields.descricao.required=!imageOnly;
  fields.descricao.minLength=imageOnly?0:2;
  $('#descricao-label').textContent='Descrição acessível da imagem'+(imageOnly?' (opcional)':'');
}
fields.formato.onchange=updateBannerFormat;
function originalArt(b){return arteDoBanner({id:b.id});}
function showArt(src,alt){discardPreview();preview.hidden=!src;if(src)preview.src=src;else preview.removeAttribute('src');preview.alt=alt||'';}
function closeBanner(){discardPreview();bannerForm.reset();bannerForm.hidden=true;editingBanner=null;restoreArt=false;}
function editBanner(b=null){
  closeBanner();editingBanner=b;bannerForm.hidden=false;$('#banner-title').textContent=b?'Editar banner':'Novo banner';
  for(const key of ['titulo','texto','descricao'])fields[key].value=b?.[key]||'';
  fields.formato.value=b?.destino?'imagem':'texto';fields.destino.value=b?.destino||'';updateBannerFormat();
  fields.visibilidade.value=b?.visivel?'visivel':'oculto';fields.imagem.required=!b;
  (b?.acoes||[]).forEach((a,i)=>{fields['rotulo'+(i+1)].value=a.rotulo;fields['url'+(i+1)].value=a.url;});
  $('#restore-art').hidden=!(b?.url&&['abertura','programas'].includes(b.id));showArt(b?(b.url||originalArt(b)):null,b?.descricao);fields.formato.focus();
}
$('#new-banner').onclick=()=>editBanner();$('#banner-cancel').onclick=closeBanner;
$('#restore-art').onclick=()=>{restoreArt=true;fields.imagem.value='';showArt(originalArt(editingBanner),editingBanner.descricao);status('Salve o banner para restaurar a imagem original.');};
fields.imagem.onchange=()=>{
  const file=fields.imagem.files[0];
  if(!file){showArt(editingBanner?(restoreArt?originalArt(editingBanner):(editingBanner.url||originalArt(editingBanner))):null,editingBanner?.descricao);return;}
  restoreArt=false;discardPreview();previewObject=URL.createObjectURL(file);preview.src=previewObject;preview.hidden=false;preview.alt=fields.descricao.value;
};
async function moveBanner(index,step){
  const antes=team.banners.map(b=>b.id),depois=[...antes];[depois[index],depois[index+step]]=[depois[index+step],depois[index]];
  await api('ordem-banners','POST',{antes,depois});await refresh();status('Ordem dos banners atualizada.');
}
function renderBanners(){
  const host=$('#banner-list');if(!team.banners.length){host.replaceChildren(element('p','Nenhum banner cadastrado.'));return;}
  host.replaceChildren(...team.banners.map((b,i)=>{
    const name=nomeBanner(b);
    const {row,copy,actions}=record((i+1)+'. '+name,b.destino?'Somente imagem · '+b.destino:b.descricao);
    const image=element('img','');image.src=arteDoBanner(b);image.alt='';image.className='thumb';row.prepend(image);
    copy.append(element('span',b.visivel?'Visível':'Oculto',b.visivel?'tag':'tag quiet'));
    actions.append(button('Editar',()=>editBanner(b)));
    if(i>0)actions.append(button('Subir',()=>moveBanner(i,-1)));
    if(i+1<team.banners.length)actions.append(button('Descer',()=>moveBanner(i,1)));
    actions.append(button(b.visivel?'Ocultar':'Exibir',async()=>{
      await api('visibilidade-banner','POST',{id:b.id,versao:b.versao,visivel:!b.visivel});if(editingBanner?.id===b.id)closeBanner();await refresh();status(b.visivel?'Banner ocultado.':'Banner visível no site.');
    }),button('Excluir',async()=>{
      if(!confirm('Excluir definitivamente o banner “'+name+'”?'))return;
      await api('excluir-banner','POST',{id:b.id,versao:b.versao});if(editingBanner?.id===b.id)closeBanner();await refresh();status('Banner excluído.');
    }));return row;
  }));
}
bannerForm.onsubmit=run(bannerForm,async()=>{
  const formato=fields.formato.value,destino=fields.destino.value.trim();
  if(formato==='imagem'&&!linkBanner(destino))throw Error('Use uma página deste portal ou um endereço HTTPS fora do site antigo.');
  const acoes=[];for(const i of formato==='texto'?[1,2]:[]){
    const rotulo=fields['rotulo'+i].value.trim(),url=fields['url'+i].value.trim();
    if(!rotulo&&!url)continue;
    if(!rotulo||!linkBanner(url))throw Error('Informe o texto e um destino válido para o botão '+i+'.');
    acoes.push({rotulo,url});
  }
  const dados={formato,destino,id:editingBanner?.id,versao:editingBanner?.versao,titulo:fields.titulo.value,texto:fields.texto.value,descricao:fields.descricao.value,visivel:fields.visibilidade.value==='visivel',restaurar:restoreArt,acoes};
  const form=new FormData();form.set('dados',JSON.stringify(dados));if(fields.imagem.files[0])form.set('imagem',await webp(fields.imagem.files[0]),'banner.webp');
  await response(await fetch('/api/gestao/banner',{method:'POST',credentials:'same-origin',body:form}));closeBanner();await refresh();status('Banner salvo.');
});
const inv=$('#invite');function clearInvite(){inv.reset();inv.elements.email.readOnly=false;$('#invite-title').textContent='Convidar usuário';$('#cancel-invite').hidden=true;}
$('#cancel-invite').onclick=clearInvite;
function renderUsers(){
  $('#accounts').replaceChildren(...accounts.map(a=>{const {row,copy,actions}=record(a.nome,a.email);
    copy.append(element('span',a.papel==='admin'?'Administrador total':'Editor','tag'),element('small',!a.ativo?'Desativado':a.ativado?'Ativo':'Aguardando ativação'));
    if(a.id!==user.id && a.id!=='owner'){actions.append(button('Renovar acesso',()=>{inv.elements.email.value=a.email;inv.elements.email.readOnly=true;inv.elements.nome.value=a.nome;inv.elements.papel.value=a.papel;$('#invite-title').textContent='Renovar acesso';$('#cancel-invite').hidden=false;$('#delivery').hidden=true;inv.elements.nome.focus();}));
      if(a.ativo)actions.append(button(a.papel==='admin'?'Tornar editor':'Tornar administrador total',async()=>{
        const papel=a.papel==='admin'?'editor':'admin';
        if(!confirm('Alterar o perfil de '+a.nome+' para '+(papel==='admin'?'administrador total':'editor')+'?'))return;
        await api('perfil','POST',{id:a.id,papel});await refresh();status('Perfil atualizado.');
      }));
      if(a.ativo)actions.append(button('Desativar',async()=>{if(!confirm('Desativar o acesso de '+a.nome+'?'))return;await api('desativar','POST',{id:a.id});await refresh();status('Acesso desativado.');}));}return row;}));
}
inv.onsubmit=run(inv,async()=>{const data=values(inv);const exists=accounts.some(a=>a.email===data.email.trim().toLowerCase());if(exists && !confirm('Substituir o acesso anterior por um novo convite para '+data.email+'?'))return;
  const result=await api('convite','POST',data);clearInvite();$('#delivery').hidden=!result.link;$('#invite-link').value=result.link||'';await refresh();status(result.enviado?'Convite enviado por e-mail.':'Convite pronto. Compartilhe o link individual com a pessoa convidada.');});
$('#copy').onclick=run($('#copy'),async()=>{try{await navigator.clipboard.writeText($('#invite-link').value);status('Link copiado.');}catch{$('#invite-link').select();status('Copie o link selecionado.');}});
async function refresh(){team=await api('equipe');renderBrokers();renderScale();renderBanners();if(user.papel==='admin'){accounts=await api('usuarios');renderUsers();}}
boot().catch(e=>{showAccess(false);status(e.message);});
