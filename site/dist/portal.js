import { initQuote } from '/cotacao.js';
import {renderHero} from '/destaques.js';
import { notify } from '/alertas.js';
const select = (selector, root = document) => root.querySelector(selector);

function enableBannerDrag(hero) {
  const controls = Array.from(hero.querySelectorAll('[data-hero]'));
  const slides = Array.from(hero.querySelectorAll('.hero-slide'));
  if(slides.length<2 && !hero.querySelector('.image-slide'))return;
  let current = controls.findIndex(button => button.getAttribute('aria-pressed') === 'true');
  let gesture = null;
  let blockClick = false;

  function show(index, direction) {
    if (current === index) return;
    current = index;
    hero.style.setProperty('--slide-exit', (-direction * 16) + 'px');
    slides.forEach((slide, i) => { slide.inert = i !== index; });
    controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function reset() {
    gesture = null;
    hero.classList.remove('dragging');
    hero.style.removeProperty('--drag-offset');
  }

  controls.forEach((button, index) => {
    button.addEventListener('click', () => show(index, Math.sign(index - current)));
  });
  hero.addEventListener('dragstart', event => event.preventDefault());
  hero.addEventListener('pointerdown', event => {
    if (!event.isPrimary) { reset(); return; }
    blockClick = false;
    if (event.button !== 0 || event.target.closest('.hero-switch')) return;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false};
    // Capture on the original element so a stationary tap still activates its link.
    event.target.setPointerCapture(event.pointerId);
  });
  hero.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      blockClick = true;
      if (Math.abs(dy) >= Math.abs(dx)) { reset(); return; }
      gesture.horizontal = true;
      if(slides.length>1)hero.classList.add('dragging');
    }
    hero.style.setProperty('--drag-offset', Math.max(-40, Math.min(40, dx * 0.25)) + 'px');
  });
  hero.addEventListener('pointerup', event => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const threshold = Math.max(36, Math.min(64, hero.clientWidth * 0.08));
    reset();
    if (slides.length<2 || Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    blockClick = true;
    const step = dx < 0 ? 1 : -1;
    show((current + step + controls.length) % controls.length, step);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    hero.addEventListener(type, event => { if (event.pointerId === gesture?.id) reset(); });
  }
  hero.addEventListener('click', event => {
    if (!blockClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

// Account for edited titles, wrapped labels, text zoom and the user's font settings.
function fitBannerCopy(frame,copy) {
  let pending=0;
  function fit() {
    pending=0;
    const hidden=[];
    copy.removeAttribute('data-fit-copy');
    const fits=()=>copy.offsetHeight<=frame.clientHeight && copy.scrollWidth<=copy.clientWidth+1;
    for(const part of ['description','mark','actions','heading']) {
      if(fits())break;
      hidden.push(part);
      copy.dataset.fitCopy=hidden.join(' ');
    }
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(fit);};
  const observer=new ResizeObserver(schedule);
  observer.observe(frame);
  document.fonts?.ready.then(schedule);
  fit();
}
function fitSlides(hero) {
  hero.querySelectorAll('.hero-body,.promo-content').forEach(copy=>fitBannerCopy(copy.closest('.hero-slide'),copy));
}
document.querySelectorAll('.campaign-copy').forEach(copy=>fitBannerCopy(copy.parentElement,copy));

const hero = select('.hero');
async function activateHero(node){
  if(!node.hasAttribute('data-managed')){
    try{
      const res=await fetch('/api/portal',{cache:'no-store'});
      if(res.ok){
        const data=await res.json();
        if(data.catalogo===2){
          const template=document.createElement('template');
          template.innerHTML=renderHero(data.banners,location.pathname.startsWith('/home-effect'));
          const next=template.content.querySelector('.hero');node.replaceWith(template.content);node=next;
        }
      }
    }catch{ /* A distribuição estática mantém o carrossel local. */ }
  }
  if(node?.matches('.hero')){fitSlides(node);enableBannerDrag(node);}
}
if(hero)activateHero(hero);

function toWhatsapp(form, number, title) {
  const details = Array.from(new FormData(form), ([name, value]) => name + ': ' + String(value).trim());
  const url = new URL('https://api.whatsapp.com/send');
  url.searchParams.set('phone', number);
  url.searchParams.set('text', [title, ...details].join('\n'));
  window.location.assign(url.href);
}
const query = new URLSearchParams(location.search);
if (document.querySelector('.quote-step')) initQuote();
select('[data-contact]')?.addEventListener('submit', event => {
  event.preventDefault();
  toWhatsapp(event.currentTarget, '556130444401', 'Mensagem para o atendimento Quallity');
});

function toggleFields(container, show) {
  container.hidden = !show;
  for (const input of container.querySelectorAll('input')) {
    input.disabled = !show;
    if (!show) {
      if (input.type === 'radio') input.checked = false;
      else input.value = '';
    }
  }
}
function activateReport(form, live) {
  if (!live) return;
  select('.official-intake').hidden = true;
  form.hidden = false;
  const button = select('button[type=submit]',form);
  function visibility() {
    const identified = form.elements.g0.value === 'Desejo me identificar';
    toggleFields(select('#identidade'),identified);
    form.elements.nome.required = identified;
    toggleFields(select('#retorno'),identified);
    form.elements.email.required = identified && form.elements.retorno.value === 'Sim';
    toggleFields(select('#outrolocal'),form.elements.g1.value === 'Outros');
    toggleFields(select('#outracategoria'),form.elements.categoria.value === 'Outros');
  }
  form.addEventListener('change', visibility);
  visibility();
  const files = form.elements.evidencia;
  const list = select('[data-files]',form);
  let selected = [];
  function syncFiles() {
    const transfer = new DataTransfer();
    selected.forEach(f => transfer.items.add(f));
    files.files = transfer.files;
    const valid = selected.length <= 3 && selected.reduce((n,f)=>n+f.size,0) <= 4*1024*1024;
    files.setCustomValidity(valid?'':'Selecione até três arquivos, com até 4 MB no total.');
    list.replaceChildren();
    selected.forEach((f,i)=>{
      const row = document.createElement('li');
      row.append(document.createTextNode(f.name+' '));
      const remove = document.createElement('button');
      remove.type='button'; remove.textContent='Remover'; remove.setAttribute('aria-label','Remover '+f.name);
      remove.addEventListener('click',()=>{selected.splice(i,1);syncFiles();});
      row.append(remove);list.append(row);
    });
  }
  function addFiles(newFiles) {
    for (const f of newFiles) if (!selected.some(old=>old.name===f.name && old.size===f.size && old.lastModified===f.lastModified)) selected.push(f);
    syncFiles();
  }
  files.addEventListener('change',()=>addFiles(Array.from(files.files)));
  const zone = files.closest('label');
  zone.addEventListener('dragover',e=>e.preventDefault());
  zone.addEventListener('drop',e=>{e.preventDefault();addFiles(e.dataTransfer.files);});
  let requestId;
  form.addEventListener('input',()=>{requestId=undefined;});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const status = select('[role=status]',form);
    button.disabled = true;
    status.textContent='Enviando seu registro…';
    try {
      requestId ||= crypto.randomUUID();
      const response=await fetch(form.action,{method:'POST',headers:{'X-Registro':requestId},body:new FormData(form),credentials:'same-origin'});
      const result=await response.json();
      if (!response.ok || typeof result.protocolo!=='string') throw new Error(result.erro || 'Envio sem confirmação.');
      try {sessionStorage.setItem('quallity-recebimento',result.protocolo);} catch {}
      form.reset();location.replace('/compliance/registro/confirmacao/');
    } catch(err) {
      status.textContent=err.message+' Seus campos continuam disponíveis nesta página. Para falar com o Comitê, use o canal institucional.';
      notify('erro', 'O envio não foi confirmado. Revise a mensagem do formulário e tente novamente.', button);
      official.hidden=false;
    } finally {button.disabled=false;}
  });
}
const report=select('#canal');
if (report) {
  fetch('/api/canal',{credentials:'same-origin',cache:'no-store'})
    .then(r=>r.ok?r.json():{}).then(d=>activateReport(report,d.ativo===true)).catch(()=>activateReport(report,false));
}
const receipt=select('#recebido');
if (receipt) {
  let protocol = '';
  try {protocol=sessionStorage.getItem('quallity-recebimento') || '';sessionStorage.removeItem('quallity-recebimento');} catch {}
  const demo=query.get('demonstracao')==='1';
  if (protocol || demo) {
    if (demo) {
      select('h2',receipt).textContent='Demonstração da confirmação';
      receipt.querySelectorAll('p').forEach(p=>p.hidden=true);
      const note=document.createElement('p');note.textContent='A demonstração foi concluída. Nenhum relato foi enviado.';receipt.append(note);
    } else {select('[data-number]',receipt).textContent='Protocolo '+protocol;}
    select('[data-no-receipt]').hidden=true;
    receipt.addEventListener('close',()=>location.replace('/compliance/'));
    receipt.showModal();
    notify(demo ? 'info' : 'sucesso', demo ? 'Demonstração concluída. Nenhum relato foi enviado.' : 'Seu registro foi recebido. Consulte o protocolo na tela.');
  }
}

// Native validation still directs the visitor to the first field needing attention.
let invalidBatch = false;
document.addEventListener('invalid', event => {
  if (!event.target.form || invalidBatch) return;
  invalidBatch = true;
  notify('atencao', 'Revise o campo indicado antes de continuar.', event.target);
  setTimeout(() => {invalidBatch = false;}, 0);
}, true);

const errorView = select('.error-view');
if (errorView) {
  const retry = select('[data-retry]', errorView);
  if (retry) {
    const canonicalPath = '/erros/' + errorView.dataset.http;
    const isExample = location.pathname.replace(/(?:\/index\.html|\/)$/, '') === canonicalPath;
    const target = isExample ? '/' : location.pathname + location.search;
    retry.href = target;
    retry.addEventListener('click', async event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (retry.getAttribute('aria-busy') === 'true') return;
      retry.setAttribute('aria-busy', 'true');
      retry.textContent = 'Verificando…';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(target, {method:'HEAD', cache:'no-store', signal:controller.signal});
        if (response.ok || response.status === 405) location.replace(target);
        else notify('erro', 'O serviço continua indisponível. Tente novamente em alguns minutos.', retry);
      } catch {
        notify('atencao', 'O serviço não respondeu. Confira sua conexão e tente novamente.', retry);
      } finally {
        clearTimeout(timeout);
        retry.removeAttribute('aria-busy');
        retry.textContent = 'Tentar novamente';
      }
    });
  }
  const form = select('[data-page-search]', errorView);
  if (form) {
    const input = form.querySelector('input');
    const list = select('[data-page-results]', errorView);
    const status = select('[data-search-status]', errorView);
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
    const items = [...list.querySelectorAll('li')].map(node => ({
      node, text:normalize(node.textContent + ' ' + node.dataset.termos + ' ' + node.querySelector('a').pathname.replace(/[-/]/g, ' '))
    }));
    function search() {
      const query = normalize(input.value).trim().split(/\s+/).filter(Boolean);
      let count = 0;
      for (const {node, text} of items) {
        node.hidden = !query.every(word => text.includes(word));
        if (!node.hidden) count++;
      }
      list.hidden = !count;
      status.textContent = !query.length ? 'Todas as páginas do portal' : !count ? 'Nenhuma página encontrada. Tente outro termo, como “planos” ou “contatos”.' :
        count === 1 ? '1 página encontrada.' : count + ' páginas encontradas.';
    }
    form.hidden = false;
    form.addEventListener('submit', event => {event.preventDefault(); search();});
    input.addEventListener('input', search);
    search();
  }
}

for (const form of document.querySelectorAll('form[data-institucional]')) {
  const personal = form.querySelector('[data-denuncia-identidade]');
  const card = form.querySelector('[data-carteirinha]');
  const status = form.querySelector('[role=status]');
  function atualizar() {
    if(personal)toggleFields(personal,form.elements.retorno.value==='Sim');
    if(card)toggleFields(card,['Sou cliente beneficiário','Sou cliente empresa','Sou credenciado'].includes(form.elements.perfil.value));
  }
  form.addEventListener('change',atualizar);
  atualizar();
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('button[type=submit]');
    if(button.disabled)return;
    button.disabled=true;status.textContent='Enviando…';
    try{
      const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
      const result=await response.json().catch(()=>({}));
      if(!response.ok || result.recebido!==true)throw Error(result.erro || 'O serviço não confirmou o envio. Seus dados continuam no formulário.');
      form.reset();atualizar();status.textContent='O canal institucional confirmou o recebimento.';
      notify('sucesso',status.textContent);
    }catch(err){
      status.textContent=err instanceof TypeError?'Falha de conexão. Confira a rede antes de tentar novamente.':err.message;
      notify('erro',status.textContent);
    }finally{button.disabled=false;}
  });
}
