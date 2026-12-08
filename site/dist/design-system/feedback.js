import { alertLabels, notify } from '/alertas.js';

const examples = {
  info:'Um novo comunicado está disponível.',
  sucesso:'A alteração foi salva no exemplo.',
  atencao:'Revise os dados antes de continuar.',
  erro:'O exemplo não foi carregado. Tente novamente.'
};

export function alertButtons() {
  return Object.entries(alertLabels).map(([type, label]) =>
    '<button type="button" class="qx-btn" data-preview-alert="' + type + '">' + label + '</button>').join('');
}

export function bindFeedback(root) {
  root.querySelectorAll('[data-preview-alert]').forEach(control => {
    control.onclick = () => notify(control.dataset.previewAlert, examples[control.dataset.previewAlert], control);
  });
}
