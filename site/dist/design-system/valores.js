import { notify } from '/alertas.js';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function valueFields() {
  return `<div class="qx-values">
    <div class="qx-grid">
      <label>Quantidade<input name="quantidade" inputmode="numeric" placeholder="Ex.: 3" maxlength="4" aria-describedby="qtd-hint qtd-error">
        <small id="qtd-hint">De 0 a 9.999 unidades.</small><small id="qtd-error" class="field-error" hidden></small></label>
      <label>Valor unitário (R$)<input name="preco" inputmode="decimal" placeholder="Ex.: 48,50" maxlength="16" aria-describedby="preco-hint preco-error">
        <small id="preco-hint">Use vírgula para os centavos.</small><small id="preco-error" class="field-error" hidden></small></label>
    </div>
    <div class="qx-total"><span id="total-label">Valor total</span><output aria-labelledby="total-label" data-total>Sem valor</output></div>
    <div class="qx-row"><button class="qx-btn primary" type="button" data-load>Carregar exemplo</button>
      <button class="qx-btn" type="button" data-clear>Limpar valores</button></div>
    </div>`;
}

function centavos(value) {
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)) return NaN;
  const [whole, cents = ''] = value.replaceAll('.', '').split(',');
  const result = Number(whole) * 100 + Number(cents.padEnd(2, '0'));
  return result <= 999999999 ? result : NaN;
}

export function bindValues(root) {
  const host = root.querySelector('.qx-values');
  const qty = host.querySelector('[name=quantidade]');
  const price = host.querySelector('[name=preco]');
  const total = host.querySelector('[data-total]');
  const load = host.querySelector('[data-load]');
  const clear = host.querySelector('[data-clear]');
  function validate(field, message) {
    const error = host.querySelector('#' + field.getAttribute('aria-describedby').split(' ')[1]);
    error.textContent = message;
    error.hidden = !message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
  }
  function draw() {
    const quantity = /^\d{1,4}$/.test(qty.value.trim()) ? Number(qty.value) : NaN;
    const priceInCents = centavos(price.value.trim());
    const badQty = Boolean(qty.value.trim()) && !Number.isFinite(quantity);
    const badPrice = Boolean(price.value.trim()) && !Number.isFinite(priceInCents);
    validate(qty, badQty ? 'Informe um número inteiro de 0 a 9.999.' : '');
    validate(price, badPrice ? 'Informe até R$ 9.999.999,99. Exemplo: 48,50.' : '');
    const value = quantity * priceInCents;
    total.textContent = Number.isSafeInteger(value) ? brl.format(value / 100) : badQty || badPrice ? 'Revise os campos' : 'Sem valor';
  }
  [qty, price].forEach(input => input.addEventListener('input', draw));
  clear.onclick = () => {
    qty.value = price.value = '';
    draw();
    notify('info', 'Os valores foram limpos.', clear);
    qty.focus();
  };
  load.onclick = async () => {
    const label = load.textContent;
    const fields = [qty, price, clear, load];
    fields.forEach(field => field.disabled = true);
    host.setAttribute('aria-busy', 'true');
    load.textContent = 'Carregando…';
    let result;
    try {
      const response = await fetch('/assets/valores-exemplo.json');
      if (!response.ok) throw new Error();
      const { quantidade, valorUnitarioCentavos } = await response.json();
      if (!Number.isInteger(quantidade) || quantidade < 0 || quantidade > 9999 ||
          !Number.isInteger(valorUnitarioCentavos) || valorUnitarioCentavos < 0 || valorUnitarioCentavos > 999999999) throw new Error();
      if (!host.isConnected) return;
      qty.value = String(quantidade);
      price.value = (valorUnitarioCentavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
      draw();
      result = ['sucesso', 'Quantidade e valor unitário carregados. Você pode editar os dois campos.'];
    } catch {
      result = ['erro', 'Não foi possível carregar os valores. Use Carregar exemplo para tentar novamente.'];
    } finally {
      host.setAttribute('aria-busy', 'false');
      fields.forEach(field => field.disabled = false);
      load.textContent = label;
    }
    if (host.isConnected) notify(...result, load);
  };
  draw();
}
