export const alertLabels = {info:'Informação', sucesso:'Sucesso', atencao:'Atenção', erro:'Erro'};

const host = document.createElement('div');
host.className = 'toast-stack';
host.setAttribute('aria-label', 'Avisos');
host.setAttribute('role', 'region');
const audio = new Audio();
audio.volume = 0.65;
audio.hidden = true;
audio.preload = 'none';
document.body.append(audio);
const durations = {info:8000, sucesso:8000, atencao:12000, erro:16000};
const active = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('visibilitychange', () => {
  for (const notice of active.values()) notice.sync();
});
let pending;
let latest;

function placeHost() {
  const dialogs = [...document.querySelectorAll('dialog[open]')];
  const parent = dialogs.at(-1) || document.body;
  if (host.parentElement !== parent) parent.append(host);
}
placeHost();
document.addEventListener('toggle', event => {
  if (event.target.matches('dialog')) placeHost();
}, true);

function play(entry) {
  latest = entry;
  pending = undefined;
  audio.src = '/assets/alertas/' + entry.type + '.wav';
  audio.play().catch(error => {
    if (latest === entry && entry.node.isConnected && error.name === 'NotAllowedError') pending = entry;
  });
}
function retryAudio(event) {
  if (pending && pending.node.isConnected && !event.target.closest?.('[data-close-toast]')) play(pending);
}
document.addEventListener('click', retryAudio, true);
document.addEventListener('keydown', retryAudio, true);

export function notify(type, message, origin = document.activeElement) {
  if (!Object.hasOwn(alertLabels, type) || !message) return;
  placeHost();
  const existing = [...host.children].find(el => active.has(el) && el.dataset.type === type && el.querySelector('p').textContent === message);
  if (existing) {active.get(existing).restart(); return;}
  const node = document.createElement('article');
  node.className = 'toast';
  node.dataset.type = type;
  node.innerHTML = '<svg class="icon" aria-hidden="true"><use href="/assets/icones.svg#alerta-' + type +
    '"></use></svg><div><strong></strong><p></p></div><button type="button" data-close-toast aria-label="Fechar alerta">' +
    '<svg class="icon" aria-hidden="true"><use href="/assets/icones.svg#close"></use></svg></button>' +
    '<span class="toast-track" aria-hidden="true"><span></span></span>';
  const text = node.querySelector('div');
  text.setAttribute('role', type === 'erro' ? 'alert' : 'status');
  text.setAttribute('aria-atomic','true');
  host.append(node);
  text.querySelector('strong').textContent = alertLabels[type];
  text.querySelector('p').textContent = message;
  const entry = {type, node};
  play(entry);
  const countdown = node.querySelector('.toast-track > span').animate(
    [{transform:'scaleX(1)'}, {transform:'scaleX(0)'}],
    {duration:durations[type], easing:'linear', fill:'both'}
  );
  let hovered = false;
  function sync() {
    if (!active.has(node)) return;
    if (hovered || document.hidden || node.contains(document.activeElement)) countdown.pause();
    else countdown.play();
  }
  function restart() {
    countdown.currentTime = 0;
    play(entry);
    sync();
  }
  function dismiss() {
    if (!active.delete(node)) return;
    const restore = node.contains(document.activeElement);
    countdown.pause();
    if (pending === entry) pending = undefined;
    if (latest === entry) {latest = undefined; audio.pause();}
    if (restore && origin?.isConnected) origin.focus({preventScroll:true});
    node.inert = true;
    function remove() {
      countdown.cancel();
      node.remove();
    }
    if (reducedMotion.matches) {remove(); return;}
    const style = getComputedStyle(node);
    const exit = node.animate(
      [{transform:style.transform, opacity:style.opacity},
       {transform:'translateX(calc(100% + 1rem))', opacity:0}],
      {duration:280, easing:style.getPropertyValue('--ease-in-out').trim(), fill:'forwards'}
    );
    exit.onfinish = remove;
    exit.oncancel = remove;
  }
  active.set(node, {sync, restart});
  countdown.onfinish = dismiss;
  node.querySelector('button').onclick = dismiss;
  node.addEventListener('pointerenter', e => {hovered = e.pointerType !== 'touch'; sync();});
  node.addEventListener('pointerleave', () => {hovered = false; sync();});
  node.addEventListener('focusin', sync);
  node.addEventListener('focusout', () => queueMicrotask(sync));
  sync();
}

window.addEventListener('offline', () => notify('atencao', 'Você está sem conexão. Confira a internet antes de enviar um formulário.'));
window.addEventListener('online', () => notify('info', 'Sua conexão com a internet foi restabelecida.'));
window.addEventListener('pagehide', () => {pending = undefined; latest = undefined; audio.pause();});
