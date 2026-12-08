import { variantes } from '/imagens.js';
import { guiaDigital } from './guia.js';
import {
  renderExample,
  bindExample
} from './examples.js';
const chapters = [
  ['fundamentos', 'Fundamentos', 'book'],
  ['marca', 'Ativos da marca', 'brand'],
  ['cores', 'Cores', 'palette'],
  ['tipografia', 'Tipografia', 'type'],
  ['botoes', 'Botões', 'click'],
  ['formularios', 'Formulários', 'form'],
  ['componentes', 'Biblioteca', 'layers'],
  ['widgets', 'Widgets', 'grid'],
  ['fundos', 'Background', 'layout'],
  ['espacamento', 'Espaçamento', 'ruler'],
  ['empty-states', 'Empty States', 'file'],
  ['dashboards', 'Dashboards', 'grid'],
  ['emails', 'E-mails', 'mail'],
  ['aplicacao', 'Aplicação', 'layout']
];
const intro = {
  marca: 'Arquivos para aplicar a assinatura Quallity em fundos claros, escuros e materiais institucionais.',
  cores: 'Consulte os valores da marca e experimente combinações em uma prévia local.',
  tipografia: 'A escala tipográfica organiza a leitura entre chamadas, orientações e ações.',
  botoes: 'Ações de acesso e contratação usam rótulos diretos e formatos consistentes.',
  formularios: 'Campos, seletores e estados para orientar o preenchimento de uma solicitação.',
  componentes: 'Elementos reutilizáveis para identificar informações, comunicar estados e navegar.',
  widgets: 'Superfícies e controles para reunir informações relacionadas em uma interface.',
  fundos: 'Cores sólidas, gradientes e grafismos definem os fundos das seções.',
  espacamento: 'Medidas de referência para composição, agrupamento e adaptação das telas.',
  'empty-states': 'Mensagens que explicam uma ausência de conteúdo e indicam uma próxima ação.',
  dashboards: 'Composições de indicadores, gráficos e listas para acompanhar o atendimento.',
  emails: 'Modelos demonstrativos para comunicações com beneficiários e parceiros.',
  aplicacao: 'Estados do sistema e pontos de entrada do portal.'
};
const icon = name => '<svg class="icon" aria-hidden="true"><use href="/assets/icones.svg#' + name + '"></use></svg>';
const panel = (label, body) => '<section class="sample"><h2>' + label + '</h2>' + body + '</section>';
const fileLink = (path, label) => '<a class="control" href="' + path + '" download>' + icon('download') + label + '</a>';
const pills = labels => '<div class="principles">' + labels.map(label => '<span>' + label + '</span>').join('') + '</div>';

function imagem(src, sizes) {
  return 'src="' + src + '" sizes="' + sizes + '" srcset="' + variantes[src] + '"';
}

function manualDigital() {
  return '<details class="manual-text"><summary>Ler o manual de identidade digital do portal</summary><article>' + guiaDigital + '</article></details>';
}

function foundations() {
  const tags = ['Rede credenciada', 'Beneficiários', 'Programas de saúde', 'Planos de saúde', 'Atendimento', 'Parceiros'];
  return '<section class="foundation" aria-label="Fundamentos da marca"><div class="foundation-copy"><span class="version">Identidade visual · v1.1</span><h1>A saúde<br><em>ao alcance</em><br>de todos.</h1><p>A identidade digital da Quallity Pró Saúde aproxima beneficiários, parceiros e serviços. O vermelho da marca, as fotografias e a linguagem direta conduzem cada etapa da navegação.</p>' +
    pills(['Humana', 'Acessível', 'Clara', 'Próxima']) +
    '</div><div class="orbit" aria-label="Universo da marca"><div class="rings"></div><img ' + imagem('/assets/brand/simbolo.png', '80px') + ' alt="Monograma Q">' +
    tags.map((t, i) => '<span class="orb orb-' + i + '">' + t + '</span>').join('') +
    '</div></section><section class="manual-download">' + icon('file') +
    '<div><h2>Manual da marca para LLM</h2><p>Regras de identidade, tokens e exemplos de aplicação para orientar a criação de interfaces da Quallity.</p></div>' +
    fileLink('/assets/manual-quallity.md', 'Baixar documento para LLM') + '</section>' + manualDigital();
}
const brandAssets = [
  ['color', 'Assinatura principal', 'Fundo claro', ''],
  ['negativa', 'Negativa com traço rosa', 'Fundo escuro', 'ink'],
  ['branca', 'Branca monocromática', 'Aplicação em uma cor', 'ink'],
  ['preta', 'Preta monocromática', 'Documentos e alto contraste', ''],
  ['assinatura', 'Assinatura com slogan', 'Comunicações institucionais', ''],
  ['grupo', 'Quallity e Mantevida', 'Assinatura conjunta', '']
];

function assetCard([file, title, description, background]) {
  return '<article class="asset-card"><div class="asset-view ' + background + '"><img loading="lazy" alt="' + title +
    '" ' + imagem('/assets/brand/' + file + '.png', '240px') + '></div><div class="asset-meta"><div><h3>' + title + '</h3><p>' + description +
    '</p></div>' + fileLink('/assets/brand/' + file + '.png', 'PNG') + '</div></article>';
}

function brand() {
  return manualDigital() + panel('Logos', '<div class="asset-grid">' + brandAssets.map(assetCard).join('') + '</div><p class="vector">' + fileLink(
      '/assets/brand/quallity-vetor.pdf', 'Baixar matriz vetorial em PDF') + '</p>') +
    panel('Ícones', '<div class="asset-grid">' + assetCard(['simbolo', 'Monograma Q', 'Identificação em espaços compactos', '']) +
      assetCard(['favicon', 'Favicon', 'Ícone da aba do navegador', '']) + '</div>') +
    panel('Animações',
      '<div class="demo motion"><img ' + imagem('/assets/brand/color.png', '240px') + ' alt="Assinatura Quallity" id="motion-logo"><button class="control" id="play-motion">Reproduzir entrada</button></div>'
      );
}
const palettes = [
  ['Marca', [
    ['Vermelho da marca', '#BA202F'],
    ['Vermelho de ação', '#FF0016'],
    ['Coral do protótipo', '#FC7174'],
    ['Rosa da assinatura', '#EE7176']
  ]],
  ['Estrutura e leitura', [
    ['Texto', '#080808'],
    ['Fundo claro', '#FFFFFF'],
    ['Superfície suave', '#F7F7F7'],
    ['Painel escuro', '#251B1E']
  ]],
  ['Estados de interface', [
    ['Sucesso', '#19734D'],
    ['Informação', '#2259AB'],
    ['Atenção', '#835A00'],
    ['Erro', '#B51B34']
  ]]
];

function colors() {
  return panel('Predefinições e prévia',
      '<div class="demo"><div class="field"><label for="accent-hex">Cor de destaque</label><span><input id="accent-picker" type="color" aria-describedby="picker-help" value="#ba202f" aria-label="Escolher cor de destaque"><input id="accent-hex" placeholder="#BA202F" maxlength="7" pattern="#[A-Fa-f0-9]{6}" value="#BA202F" aria-describedby="hex-help"></span><small id="picker-help">Abra a paleta para escolher uma cor.</small><small id="hex-help">Use # seguido de seis dígitos hexadecimais.</small></div><div class="presets">' +
      palettes[0][1].map(([n, c]) => '<button class="control" data-preset="' + c + '">' + n + '</button>').join('') +
      '</div><div class="color-previews"><div><small>Tema claro</small><strong>Rede credenciada</strong><span>Consultar rede</span></div><div><small>Tema escuro</small><strong>Rede credenciada</strong><span>Consultar rede</span></div></div></div>'
      ) +
    palettes.map(([title, swatches]) => panel(title, '<div class="swatches">' + swatches.map(([name, color]) =>
      '<button type="button" class="swatch" data-copy="' + color + '" title="Copiar ' + color + '"><i style="background:' +
      color + '"></i><span>' + name + '</span><code>' + color + ' ' + icon('copy') + '</code></button>').join('') + '</div>'))
    .join('');
}

function typography() {
  const scale = [
    ['Título principal', '50 px · regular', 'A saúde ao alcance de todos.', 50],
    ['Título de seção', '36 px · regular', 'Conheça nossos planos', 36],
    ['Título de cartão', '28 px · regular', 'Rede credenciada', 28],
    ['Corpo', '18 px · regular', 'Encontre uma unidade perto de você.', 18],
    ['Ação', '14 px · negrito', 'Quero cotar', 14]
  ];
  return panel('Família tipográfica',
    '<div class="demo type-spec"><span>Aa</span><div><h3>Lato</h3><p>Regular 400 e Bold 700. A família é carregada pelo próprio site. Arial e sans-serif são as alternativas do sistema.</p></div></div>'
    ) + panel('Hierarquia de leitura', '<div class="demo">' + scale.map(([n, m, t, size]) => '<div class="type-row"><div><b>' +
    n + '</b><small>' + m + '</small></div><span style="font-size:clamp(1rem,' + size / 10 + 'vw,' + size +
    'px);font-weight:' + (size === 14 ? 700 : 400) + '">' + t + '</span></div>').join('') + '</div>') + panel('Par aplicado',
    '<div class="demo"><h3>Rede de atendimento</h3><p id="especialidade-ajuda">Escolha uma especialidade para consultar o guia.</p><div class="type-controls"><label class="field">Especialidade<select aria-describedby="especialidade-ajuda"><option>Clínica médica</option><option>Cardiologia</option><option>Pediatria</option></select></label><a class="control" href="https://facgeo.quallity.srv.br/">Consultar rede</a></div></div>'
    ) + panel('Famílias alternativas',
    '<div class="demo type-row"><strong>Arial / sans-serif</strong><span style="font-family:Arial,sans-serif">A saúde ao alcance de todos.</span></div>'
    );
}
const demoBtn = (t, cl = '', attrs = '') => '<button type="button" class="spec-button ' + cl + '" ' + attrs + '>' + t +
  '</button>';

function buttons() {
  return panel('Variantes', '<div class="demo button-set">' + demoBtn('Quero cotar', 'b-main') + demoBtn('Sou parceiro',
      'b-line') + demoBtn('Saiba mais', 'b-soft') + demoBtn('Voltar', 'b-link') + '</div>') +
    panel('Navegação', '<div class="demo button-set"><a class="control" href="#tipografia">' + icon('left') +
      ' Anterior</a><a class="control" href="#formularios">Próxima ' + icon('right') + '</a></div>') +
    panel('Tamanhos', '<div class="demo button-set">' + demoBtn('Pequeno', 'b-main size-s') + demoBtn('Médio', 'b-main') +
      demoBtn('Grande', 'b-main size-l') + '</div>') +
    panel('Estados', '<div class="demo button-set">' + demoBtn('Normal', 'b-main') + demoBtn('Hover', 'b-hover') + demoBtn('Foco',
      'b-focus') + demoBtn('Desabilitado', 'b-main', 'disabled') + '</div><p class="sample-result" aria-live="polite"></p>');
}

function backgrounds() {
  const items = [
    ['Base', '--surface', 'base'],
    ['Superfície elevada', '--panel', 'elev'],
    ['Halo da marca', 'radial-gradient', 'halo'],
    ['Transição institucional', 'linear-gradient', 'gradient'],
    ['Grade', 'background-size: 32px', 'grid-bg'],
    ['Pontos', 'background-size: 16px', 'dots'],
    ['Órbitas', 'border-radius: 50%', 'orbits']
  ];
  return panel('Superfícies e texturas', '<div class="bg-grid">' + items.map(([title, t, cl]) =>
      '<article class="bg-item"><div class="bg-view ' + cl + '"></div><h3>' + title + '</h3><code>' + t + '</code></article>')
    .join('') + '</div>');
}

function spacing() {
  return panel('Escala de espaçamento', '<div class="demo space-rows">' + [4, 8, 12, 16, 24, 32, 48, 64].map(v => '<div><code>' +
      v + ' px</code><span style="width:var(--space-' + v + ')"></span></div>').join('') + '</div>') +
    panel('Distância entre contêineres', '<div class="demo breakpoints"><p><strong>Cartões lado a lado</strong> · 24 px. Em telas de até 700 px, 16 px.</p><p><strong>Alinhamento das páginas públicas</strong> · Cabeçalho, seções e rodapé usam até 69 rem (1104 px) de largura de conteúdo. As margens laterais variam de 1 a 3 rem e reservam espaço para os atalhos fixos quando necessário.</p><p><strong>Seções principais da Home</strong> · Recuo vertical de 64 px no desktop e 48 px no celular.</p><p><strong>Seções do manual</strong> · 32 px entre grupos de exemplos.</p></div>') +
    panel('Composição de widgets',
      '<div class="layout-sample"><div><small>24 px de margem interna</small><h3>Atendimento</h3><p>O conteúdo e a ação têm um intervalo maior que o espaço entre título e descrição.</p></div></div>'
      ) +
    panel('Dimensões de botões', '<p>A área de acionamento mínima é de 48 × 48 px. A variante pequena usa menos espaço nas laterais.</p><div class="demo button-set">' + ['Pequeno · 48 px', 'Médio · 48 px', 'Grande · 56 px'].map((t, i) =>
      '<span class="spec-button b-line ' + ['size-s', '', 'size-l'][i] + '">' + t + '</span>').join('') + '</div>') +
    panel('Breakpoints',
      '<div class="demo breakpoints"><p><strong>Até 700 px</strong> · Conteúdo em uma coluna. Os quatro atalhos públicos ficam em uma barra fixa inferior nas telas compactas.</p><p><strong>Até 52 rem</strong> · Imagem panorâmica seguida do texto da Home.</p><p><strong>Até 940 px</strong> · Navegação da Home em menu compacto.</p><p><strong>Acima de 940 px</strong> · Cabeçalho horizontal e cartões de planos em três colunas.</p></div>'
      );
}
const renderers = {
  fundamentos: foundations,
  marca: brand,
  cores: colors,
  tipografia: typography,
  botoes: buttons,
  fundos: backgrounds,
  espacamento: spacing
};
const page = document.querySelector('#content');
const rail = document.querySelector('#rail');
const menuButton = document.querySelector('#open-menu');
const collapse = document.querySelector('#collapse');

function setMobile(open) {
  document.body.classList.toggle('menu-open', open);
  document.querySelector('#scrim').hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  if (open) collapse.focus();
  else if (rail.contains(document.activeElement) && matchMedia('(max-width:800px)').matches) menuButton.focus();
}

function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  for (const btn of document.querySelectorAll('[data-theme-mode]')) btn.setAttribute('aria-pressed', String(btn.dataset
    .themeMode === mode));
}
setTheme('dark');
for (const btn of document.querySelectorAll('[data-theme-mode]')) btn.onclick = () => setTheme(btn.dataset.themeMode);
menuButton.onclick = () => setMobile(true);
document.querySelector('#scrim').onclick = () => setMobile(false);
collapse.onclick = () => {
  if (matchMedia('(max-width:800px)').matches) {
    setMobile(false);
    return
  }
  const small = document.body.classList.toggle('collapsed');
  collapse.setAttribute('aria-expanded', String(!small));
  collapse.title = small ? 'Expandir menu' : 'Recolher menu';
  collapse.setAttribute('aria-label', collapse.title);
};
window.matchMedia('(max-width:800px)').addEventListener('change', () => setMobile(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMobile(false)
});
const address = slug => slug === 'fundamentos' ? '#fundamentos' : '#' + slug;
const makeNav = (active) => chapters.map(([s, t, i]) => '<a href="' + address(s) + '" title="' + t + '" ' + (s === active ?
  'aria-current="page"' : '') + '>' + icon(i) + '<span>' + t + '</span></a>').join('');

function pagination(index) {
  const end = chapters.length - 1;
  const nav = (idx, txt, ico, after) => idx < 0 || idx > end ? '<button disabled>' + txt + '</button>' : '<a href="' + address(
    chapters[idx][0]) + '">' + (after ? '' : icon(ico)) + txt + (after ? icon(ico) : '') + '</a>';
  return nav(index - 1, 'Anterior', 'left', false) + '<div>' + chapters.map(([s, t], i) => '<a href="' + address(s) +
    '" aria-label="Abrir página ' + (i + 1) + ': ' + t + '" ' + (i === index ? 'aria-current="page"' : '') + '>' + (i + 1) +
    '</a>').join('') + '</div>' + nav(index + 1, 'Próxima', 'right', true);
}

function swatchPreview(color) {
  const previews = document.querySelector('.color-previews');
  previews.style.setProperty('--test-color', color);
  const c = color.slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) **
    2.4);
  previews.style.setProperty('--test-ink', c[0] * .2126 + c[1] * .7152 + c[2] * .0722 > .179 ? '#000' : '#fff');
  document.querySelector('#accent-picker').value = color;
  const hex = document.querySelector('#accent-hex');
  hex.value = color.toUpperCase();
  hex.setCustomValidity('');
  hex.setAttribute('aria-invalid', 'false');
  page.querySelector('#hex-help').textContent = 'Use # seguido de seis dígitos hexadecimais.';
}

function bind(slug) {
  if (slug === 'cores') {
    const hex = page.querySelector('#accent-hex');
    page.querySelector('#accent-picker').oninput = e => swatchPreview(e.target.value);
    hex.oninput = () => {
      if (/^#[0-9a-f]{6}$/i.test(hex.value)) swatchPreview(hex.value);
      else {
        const message = 'Cor inválida. Informe um valor como #BA202F.';
        hex.setCustomValidity(message);
        hex.setAttribute('aria-invalid', 'true');
        page.querySelector('#hex-help').textContent = message;
      }
    };
    hex.onchange = () => hex.reportValidity();
    page.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => swatchPreview(b.dataset.preset));
    page.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
      const code = b.querySelector('code');
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        code.textContent = 'Copiado';
        document.querySelector('#announcer').textContent = b.dataset.copy + ' copiado.';
        setTimeout(() => {
          code.innerHTML = b.dataset.copy + ' ' + icon('copy')
        }, 1500)
      } catch {
        const r = document.createRange();
        r.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        document.querySelector('#announcer').textContent = 'Código selecionado para cópia.'
      }
    });
  }
  if (slug === 'marca') page.querySelector('#play-motion').onclick = () => {
    const logo = page.querySelector('#motion-logo');
    logo.getAnimations().forEach(animation => animation.cancel());
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const style = getComputedStyle(logo);
    logo.animate([
      {opacity:0, transform:'translateY(6px)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:400, easing:style.getPropertyValue('--ease-out').trim()});
  };
  if (slug === 'botoes') page.querySelectorAll('button.spec-button').forEach(b => b.onclick = () => {
    page.querySelector('.sample-result').textContent = 'Botão acionado: ' + b.textContent + '.';
    document.querySelector('#announcer').textContent = page.querySelector('.sample-result').textContent
  });
  if (!renderers[slug]) bindExample(slug, page);
}

function render(moveFocus = false) {
  const fragment = location.hash.slice(1);
  if (fragment === 'painel-atual' && page.children.length) return;
  let idx = chapters.findIndex(([s]) => s === fragment);
  if (idx < 0) idx = 0;
  const [slug, title] = chapters[idx];
  document.title = title + ' | Design System Quallity';
  document.querySelector('#chapters').innerHTML = makeNav(slug);
  document.querySelector('#chapter-label').innerHTML = '<span>' + String(idx + 1).padStart(2, '0') + ' - </span>' + title;
  page.innerHTML = slug === 'fundamentos' ? foundations() : '<header class="intro"><h1>' + title + '</h1><p>' + intro[slug] +
    '</p></header>' + (renderers[slug] ? renderers[slug]() : renderExample(slug));
  document.querySelector('#pagination').innerHTML = pagination(idx);
  setMobile(false);
  bind(slug);
  if (moveFocus) {
    document.querySelector('#painel-atual').focus({
      preventScroll: true
    });
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    })
  }
}
rail.addEventListener('click', event => {
  if (event.target.closest('a')) setMobile(false)
});
window.addEventListener('hashchange', () => render(true));
render();
