import { iconCatalog } from './icones.js';
import { paginas } from './paginas.js';
import { estadosHttp } from './erros.js';
import { notify } from '/alertas.js';
import { alertButtons, bindFeedback } from './feedback.js';
import { valueFields, bindValues } from './valores.js';

function catalogIcon(id) {
  return '<svg class="qx-icon" aria-hidden="true"><use href="/assets/icones.svg#' + id + '"></use></svg>';
}

function icon(key) {
  return catalogIcon('ds-' + key);
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
}

function norm(v) {
  return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function button(label, action, style = '') {
  return '<button type="button" class="qx-btn ' + style + '" data-qx-action="' + action + '">' + label + '</button>';
}

function section(title, html, intro = '') {
  return '<section class="qx-section"><h2>' + title + '</h2>' + (intro ? '<p class="qx-intro">' + intro + '</p>' : '') + html +
    '</section>';
}

function card(content) {
  return '<div class="qx-card">' + content + '</div>';
}

function options(labels) {
  return labels.map(x => '<option>' + x + '</option>').join('');
}

function emptyBox(title, body, key, action = '', actionLabel = '') {
  return '<div class="qx-empty"><div class="qx-illustration">' + icon(key) + '</div><div><h3>' + title + '</h3><p>' + body +
    '</p></div>' + (action ? button(actionLabel, action) : '') + '</div>';
}
const channels = ['Portal', 'Telefone', 'Presencial'];
const units = ['Unidade Horizonte', 'Unidade Ipê', 'Unidade Parque', 'Unidade Cedro'];
const records = [
  ['Atendimento 01', units[0], 'Agendado', 16, '09:00', 'Portal'],
  ['Atendimento 02', units[1], 'Concluído', 16, '14:00', 'Telefone'],
  ['Atendimento 03', units[2], 'Agendado', 18, '08:30', 'Portal'],
  ['Atendimento 04', units[0], 'Em análise', 19, '10:15', 'Presencial'],
  ['Atendimento 05', units[3], 'Concluído', 23, '15:45', 'Portal'],
  ['Atendimento 06', units[1], 'Agendado', 25, '11:00', 'Telefone'],
  ['Atendimento 07', units[2], 'Concluído', 26, '16:20', 'Presencial'],
  ['Atendimento 08', units[0], 'Agendado', 30, '13:30', 'Portal']
];
const types = ['Agendado', 'Concluído', 'Em análise'];
const emailModels = [
  ['Convite de acesso', 'Beneficiário convidado', 'Acesse seu espaço Quallity',
    'Seu acesso ao portal está disponível. Use o convite para conhecer os serviços digitais.', 'Acessar o portal'
  ],
  ['Lembrete de agendamento', 'Antes do atendimento', 'Seu atendimento se aproxima',
    'Confira a data e as orientações do seu atendimento na área do beneficiário.', 'Ver agendamento'
  ],
  ['Alteração de e-mail', 'Titular da conta', 'Confirme seu novo e-mail',
    'Recebemos uma solicitação para atualizar o endereço de contato cadastrado.', 'Conferir solicitação'
  ],
  ['Comunicado institucional', 'Beneficiários', 'Um comunicado da Quallity',
    'Há uma atualização nos canais digitais. Consulte as informações no portal.', 'Ler comunicado'
  ],
  ['Confirmação de cadastro', 'Após o cadastro', 'Seu cadastro está pronto',
    'Confira os dados de contato e as opções de acesso disponíveis no seu perfil.', 'Ver meu perfil'
  ],
  ['Recuperação de acesso', 'Solicitação do titular', 'Recupere o acesso ao portal',
    'Recebemos seu pedido de recuperação de acesso. Consulte as orientações na página de acesso.', 'Recuperar acesso'
  ],
  ['Convite ao parceiro', 'Parceiro convidado', 'Seu convite para o portal',
    'Você recebeu um convite para conhecer a área de relacionamento com parceiros.', 'Ver convite'
  ],
  ['Boas-vindas', 'Novo beneficiário', 'Boas-vindas à Quallity',
    'Conheça a rede de atendimento e os canais disponíveis para acompanhar seu plano.', 'Conhecer os serviços'
  ],
  ['Solicitação recebida', 'Abertura de protocolo', 'Recebemos sua solicitação',
    'Você pode acompanhar o andamento deste protocolo na área do beneficiário.', 'Ver protocolo'
  ],
  ['Atualização de protocolo', 'Movimentação do atendimento', 'Seu protocolo foi atualizado',
    'A equipe registrou uma nova informação na sua solicitação de atendimento.', 'Ver atualização'
  ]
];
const states = [
  ['Nenhum agendamento', 'Os atendimentos agendados aparecerão aqui.', 'agenda', 'Simular agendamento',
    'Agendamento de exemplo criado.'
  ],
  ['Nenhuma unidade escolhida', 'Salve uma unidade para encontrá-la novamente.', 'hospital', 'Simular favorito',
    'Unidade de exemplo adicionada aos favoritos.'
  ],
  ['Nenhum documento', 'Os documentos disponíveis aparecerão nesta área.', 'documento', '', ''],
  ['Nenhum resultado para a busca', 'Ajuste os filtros para mostrar as unidades disponíveis.', 'busca',
    'Limpar filtro de exemplo', 'Filtro removido. Uma unidade de exemplo está disponível.'
  ]
];
const demoNote = '<p class="qx-note">Demonstração com dados fictícios. As interações acontecem apenas nesta página.</p>';
const dialog =
  '<dialog class="qx-dialog" data-qx-dialog aria-labelledby="qx-dialog-title"><h2 id="qx-dialog-title"></h2><div data-qx-body></div><form method="dialog"><button class="qx-btn primary">Fechar</button></form></dialog>';

function forms() {
  return section('Campos com valores', card(valueFields())) +
    section('Anatomia do campo', card(
      '<label>Nome de exibição <small>Obrigatório</small><input type="text" required placeholder="Ex.: Ana Silva" aria-describedby="qx-help" autocomplete="off"></label><p id="qx-help">Todo campo de digitação precisa de um rótulo visível e de um placeholder com exemplo ou instrução. O rótulo permanece após o preenchimento.</p>'
      )) +
    section('Avaliação por nota', card('<fieldset><legend>Como foi usar o portal?</legend>' +
      '<p id="qx-nota-ajuda">Escolha uma nota de 1 (muito difícil) a 5 (muito fácil).</p><div class="qx-row qx-rating">' +
      [1, 2, 3, 4, 5].map(n => '<label class="qx-check"><input type="radio" name="qx-nota" aria-describedby="qx-nota-ajuda" value="' + n + '"> ' + n + '</label>').join('') +
      '</div></fieldset>')) +
    section('Input de chat', card(
      '<form data-chat><label>Mensagem de exemplo<textarea maxlength="160" name="message" required placeholder="Digite uma mensagem de teste..."></textarea></label><div class="qx-row"><small>Até 160 caracteres</small><button class="qx-btn primary">Testar mensagem</button></div></form><p class="qx-result" data-chat-result role="status"></p>'
      )) +
    section('Padrões operacionais', card('<div class="qx-switch" aria-label="Visualização">' + button('Editor', 'form-editor') +
      button('Coleção', 'form-collection') +
      '</div><form data-form-editor><div class="qx-grid"><label>Unidade<select name="unit" required><option value="">Selecione uma unidade</option>' + options(units) +
      '</select></label><label>Canal<select name="channel" required><option value="">Selecione um canal</option>' + options(channels) +
      '</select></label><label>Data de referência<input type="date" name="date" required aria-describedby="qx-data-ajuda"><small id="qx-data-ajuda">Escolha o dia, o mês e o ano.</small></label><label>Horário<input type="time" name="time" required aria-describedby="qx-hora-ajuda"><small id="qx-hora-ajuda">Informe a hora e os minutos.</small></label></div><div class="qx-row"><button class="qx-btn" type="reset">Limpar</button><button class="qx-btn primary">Adicionar à coleção</button></div></form><div data-collection hidden><label>Buscar unidade<input type="search" data-collection-filter placeholder="Busque pelo nome da unidade..."></label><ul class="qx-rows" data-collection-list></ul></div><p data-editor-status role="status"></p>'
      )) +
    section('Preparação e acompanhamento', card(
      '<div class="qx-grid"><div><h3>Checklist para publicação</h3><p id="qx-revisao-ajuda">Marque as etapas concluídas antes de publicar um comunicado de exemplo.</p><fieldset><legend>Revisão</legend><label class="qx-check"><input type="checkbox" aria-describedby="qx-revisao-ajuda" data-review> Revisar título</label><label class="qx-check"><input type="checkbox" aria-describedby="qx-revisao-ajuda" data-review> Conferir canais</label></fieldset><p data-review-progress role="status">0 de 2 etapas concluídas.</p></div><div><h3>Quadro de solicitações</h3><label>Etapa da solicitação<select data-stage aria-describedby="qx-etapa-ajuda">' +
      options(['Recebida', 'Em análise', 'Concluída']) +
      '</select><small id="qx-etapa-ajuda">Selecione a etapa atual do protocolo.</small></label><p data-stage-preview role="status">Protocolo de exemplo · Recebida</p></div></div>')) +
    section('Seleção e anexos', card('<div class="qx-grid"><label>Tipo de atendimento<select><option value="">Selecione o tipo de atendimento</option>' + options(['Orientação',
        'Solicitação', 'Elogio'
      ]) +
      '</select></label><label>Campo desabilitado<input disabled placeholder="Aguardando preenchimento automático" value="Preenchido pelo sistema"></label></div><label class="qx-check"><input type="checkbox" aria-describedby="qx-avisos-ajuda"> Exibir avisos do portal</label><small id="qx-avisos-ajuda">Marque para incluir os avisos nesta demonstração.</small><label>Arquivo de exemplo<input type="file" accept=".pdf,.png,.jpg,.jpeg" data-upload aria-describedby="qx-file-help"></label><p id="qx-file-help">Selecione um arquivo fictício para visualizar seu nome. Ele permanece no seu dispositivo.</p><small data-file-status role="status"></small>'
      ));
}

function library() {
  return section('Identificação e status', '<div class="qx-grid">' + card(
      '<h3>Identificação da unidade</h3><small>Rede de atendimento</small><p>' + units[0] +
      '</p><span class="qx-badge">Disponível</span>') + card(
      '<h3>Pessoas de exemplo</h3><ul class="qx-rows"><li><span>Beneficiário A</span><small>Titular</small></li><li><span>Beneficiário B</span><small>Dependente</small></li></ul>'
      ) + '</div>') +
    section('Alertas', card('<div class="alert-panel"><p>Escolha um estado para exibir o alerta e ouvir o som correspondente.</p><div class="qx-row" role="group" aria-label="Testar alerta">' + alertButtons() + '</div></div>')) +
    section('Estados de conteúdo', card('<div class="qx-row">' + [
        'Carregando', 'Vazio', 'Erro', 'Sem permissão'
      ].map((x, i) => button(x, 'content-' + i)).join('') +
      '</div><p data-content-sample role="status">Carregando informações…</p>')) +
    section('Janela ampla e ações', card('<div class="qx-row">' + button('Abrir janela ampla', 'library-dialog') +
      '<details><summary>Opções do exemplo</summary><p>Exiba as informações da unidade ou consulte seu status na demonstração.</p></details></div>'
      )) +
    section('Biblioteca de ícones', card(
      '<div class="qx-grid"><label>Buscar ícone<input type="search" data-icon-search placeholder="Busque um ícone..."></label><label>Categoria<select data-icon-filter aria-describedby="qx-categoria-ajuda">' +
      options(['Todos', ...new Set(iconCatalog.map(item => item.category))]) +
      '</select><small id="qx-categoria-ajuda">Escolha uma categoria para filtrar a biblioteca.</small></label></div><div class="qx-icon-grid" data-icons></div><nav aria-label="Páginas de ícones" class="qx-row"><button type="button" class="qx-btn" data-icon-prev>Anterior</button><span data-icon-count role="status"></span><button type="button" class="qx-btn" data-icon-next>Próxima</button></nav>'
      ));
}
function widgets() {
  const surface = ['Cartão', 'Contorno', 'Grupo aberto'].map((x, i) => '<article class="qx-card qx-surface-' + i + '"><small>' +
    x + '</small><h3>Atendimentos</h3><span class="qx-kpi">8</span></article>').join('');
  return section('Uma base, três superfícies', '<div class="qx-grid three">' + surface + '</div>') +
    section('Coleções de cartões', '<div class="qx-grid three">' + ['Unidades', 'Canais', 'Protocolos'].map((x, i) => card(
      '<h3>' + x + '</h3><span class="qx-kpi">' + [4, 3, 8][i] + '</span>')).join('') + '</div>') +
    section('Detalhes no momento certo', '<div class="qx-grid">' + card(
        '<h3>Janela de confirmação</h3><p>Uma decisão breve no contexto da página.</p>' + button('Abrir pop-up', 'widget-popup')
        ) + card(
        '<h3>Opções junto ao controle</h3><div class="qx-anchor"><button type="button" class="qx-btn" data-qx-action="widget-popover" aria-expanded="false" aria-controls="qx-popover">Ajustar visualização</button><div id="qx-popover" class="qx-popover" data-popover hidden><label class="qx-check"><input type="checkbox" aria-describedby="qx-fav-ajuda" data-favorites> Somente favoritas</label><small id="qx-fav-ajuda">Marque para filtrar a lista de unidades.</small><button type="button" class="qx-btn" data-qx-action="widget-apply">Aplicar</button></div></div><p data-unit-list aria-live="polite">' +
        units.join(' · ') + '</p>') + card('<h3>Painel lateral</h3><p>Informações adicionais sobre uma unidade.</p>' + button(
        'Abrir painel', 'widget-drawer')) + card('<h3>Bottom sheet</h3><p>Opções agrupadas na parte inferior da tela.</p>' +
        button('Experimentar', 'widget-sheet')) + '</div>') +
    section('Editor com prévia', card(
      '<label>Título da mensagem<input data-widget-title placeholder="Ex.: Boas-vindas à Quallity" maxlength="60" value="Bem-vindo ao portal"></label><div class="qx-row">' +
      ['Desktop', 'Tablet', 'Celular'].map((x, i) => button(x, 'width-' + i)).join('') +
      '</div><div class="qx-preview-frame" data-widget-frame><small>Portal do beneficiário</small><h3 data-widget-preview>Bem-vindo ao portal</h3><p>Escolha um serviço para continuar.</p></div>'
      )) +
    section('Conta e alertas na página pública', card('<div class="qx-row">' + button('Perfil demonstrativo', 'widget-account') +
      button('Notificações · 2', 'widget-notices') + '</div>')) +
    section('Balão de informação', card(
      '<div class="qx-anchor qx-tip-anchor"><button type="button" class="qx-btn" aria-describedby="qx-help-tip" data-tip>Ajuda sobre a rede</button><span role="tooltip" id="qx-help-tip" class="qx-tooltip" hidden>Consulte a unidade e a especialidade antes de agendar.</span></div>'
      )) +
    section('Estrutura e camadas da página', card(
      '<ol class="qx-layer-list"><li>Conteúdo principal</li><li>Ajuda e opções ancoradas</li><li>Painéis e janelas de decisão</li></ol>'
      ));
}

function emptyStates() {
  return section('Variações de exibição', card('<div class="qx-switch">' + button('Completa', 'empty-full') + button('Compacta',
      'empty-compact') + '</div>')) +
    section('Exemplos de estado vazio', '<div class="qx-grid" data-empty-grid>' + states.map(([title, body, key, act], i) =>
      '<div data-empty-card>' + emptyBox(title, body, key, act ? 'empty-act-' + i : '', act) + '</div>').join('') + '</div>');
}

function agenda() {
  const offset = 1; // 1 December 2026 falls on Tuesday. Monday is the first column.
  return '<div class="qx-calendar" aria-label="Dezembro de 2026">' + ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d =>
    '<strong>' + d + '</strong>').join('') + '<i aria-hidden="true" style="grid-column:span ' + offset + '"></i>' + Array.from({
    length: 31
  }, (_, n) => {
    const day = n + 1,
      count = records.filter(r => r[3] === day).length;
    return '<button type="button" data-qx-action="day-' + day + '" class="' + (count ? 'has-items' : '') + '" aria-label="' +
      day + ' de dezembro, ' + count + ' atendimentos">' + day + '</button>';
  }).join('') + '</div><div class="qx-day" data-calendar-summary role="status"></div>';
}

function chartGallery() {
  const total = records.length;
  const grouped = types.map(name => [name, records.filter(r => r[2] === name).length]);
  const rows = units.map(u => {
    const rowsHere = records.filter(r => r[1] === u);
    return '<tr><th scope="row">' + u.replace('Unidade ', '') + '</th><td>' + rowsHere.length + '</td><td>' + rowsHere.filter(
      r => r[2] === 'Concluído').length + '</td></tr>';
  }).join('');
  const completed = grouped[1][1];
  const pct = n => (n * 100 / total).toLocaleString('pt-BR', {
    maximumFractionDigits: 1
  }) + '%';
  const period = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, 28],
    [29, 31]
  ];
  const weekLabels = period.map(([a, b]) => a + '–' + b);
  const weekly = period.map(([a, b]) => records.filter(r => r[3] >= a && r[3] <= b).length);
  const cumulative = weekly.map((v, i) => weekly.slice(0, i + 1).reduce((a, b) => a + b, 0));

  function graph(title, description, counts, area) {
    const max = Math.max(...counts, 1);
    const points = counts.map((n, i) => [12 + i * 53, 66 - n * 52 / max]);
    const path = points.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
    const graphic =
      '<svg class="qx-spark" viewBox="0 0 236 80" aria-hidden="true"><path d="M12 66H224" fill="none" stroke="var(--line)"/>' + (
        area ? '<path d="' + path + 'L224 66H12Z" fill="var(--accent)" opacity=".16"/>' : '') + '<path d="' + path +
      '" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linejoin="round"/>' + points.map(([x, y]) => '<circle cx="' +
        x + '" cy="' + y + '" r="3.8" fill="var(--accent)"/>').join('') + '</svg>';
    const table = '<table class="qx-table"><caption>Dias de dezembro e volume</caption><thead><tr>' + weekLabels.map(w =>
        '<th scope="col">' + w + '</th>').join('') + '</tr></thead><tbody><tr>' + counts.map(n => '<td>' + n + '</td>').join('') +
      '</tr></tbody></table>';
    return card('<h3>' + title + '</h3><p>' + description + '</p>' + graphic + table);
  }
  const funnel = [
    ['Recebidos', total],
    ['Já agendados', total - grouped[2][1]],
    ['Concluídos', completed]
  ];
  const legend = grouped.map(([name, n], i) => '<li><span class="qx-key key-' + i + '"></span>' + name + ' · ' + n + ' (' + pct(
    n) + ')</li>').join('');
  const cssPercent = n => (100 * n / total) + '%';
  const ringStops = [cssPercent(grouped[0][1]), cssPercent(grouped[0][1] + grouped[1][1])];
  const ring = 'background:conic-gradient(var(--qx-series-a) 0 ' + ringStops[0] + ',var(--qx-series-b) ' + ringStops[0] + ' ' +
    ringStops[1] + ',var(--qx-series-c) ' + ringStops[1] + ' 100%)';
  return '<div class="qx-grid qx-gallery">' +
    card('<h3>Funil de atendimento</h3><p>Etapas cumulativas da abertura à conclusão.</p><ol class="qx-funnel">' + funnel.map(([
      name, n
    ]) => '<li><div style="width:' + cssPercent(n) + '"></div><span>' + name + '</span><strong>' + n + '</strong></li>').join(
      '') + '</ol>') +
    card(
      '<h3>Tabela comparativa</h3><table class="qx-table"><caption>Atendimentos por unidade</caption><thead><tr><th scope="col">Unidade</th><th scope="col">Total</th><th scope="col">Concluídos</th></tr></thead><tbody>' +
      rows + '</tbody></table>') +
    card('<h3>Gráfico de rosca</h3><p>Situação dos oito atendimentos.</p><div class="qx-donut" aria-hidden="true" style="' +
      ring + '"><strong>' + total + '</strong></div><ul class="qx-legend">' + legend + '</ul>') +
    card('<h3>Gráfico de barras</h3><p>Distribuição entre as quatro unidades.</p><div class="qx-chart">' + units.map(u => {
      const n = records.filter(r => r[1] === u).length;
      return '<div><span>' + u.replace('Unidade ', '') + '</span><div class="qx-bar"><span style="width:' + cssPercent(n) +
        '"></span></div><strong>' + n + '</strong></div>';
    }).join('') + '</div>') +
    graph('Gráfico de área', 'Total acumulado por intervalo de dezembro.', cumulative, true) +
    graph('Gráfico de linha', 'Novos atendimentos por intervalo de dezembro.', weekly, false) +
    card(
      '<h3>Gauge de conclusão</h3><p>Proporção de atendimentos concluídos.</p><div class="qx-gauge" aria-hidden="true" style="--qx-fill:' +
      180 * completed / total + 'deg"></div><p><strong>' + pct(completed) + '</strong> · ' + completed + ' concluídos em ' +
      total + ' atendimentos.</p>') + '</div>';
}

function dashboards() {
  return section('Consulta de atendimentos', card(
      '<div class="qx-grid"><label>Buscar atendimento<input type="search" data-record-search placeholder="Busque uma unidade ou atendimento..."></label><label>Situação<select data-record-filter aria-describedby="qx-situacao-ajuda">' +
      options(['Todas as situações', ...types]) + '</select><small id="qx-situacao-ajuda">Escolha uma situação para filtrar os atendimentos.</small></label></div><div class="qx-switch">' + button('Lista',
        'records-list') + button('Blocos', 'records-grid') + '</div><div data-records></div>')) +
    section('Resumo de atendimentos', '<div class="qx-grid four">' + [
      ['Atendimentos', 8],
      ['Agendados', 4],
      ['Concluídos', 3],
      ['Em análise', 1]
    ].map(([name, n]) => card('<small>' + name + '</small><span class="qx-kpi">' + n + '</span>')).join('') + '</div>') +
    section('Distribuição por canal', card('<div class="qx-chart">' + channels.map((s, i) => {
      const n = records.filter(r => r[5] === s).length;
      return '<div><span>' + s + '</span><div class="qx-bar"><span style="width:' + n / 8 * 100 + '%;opacity:' + (1 - i *
        .15) + '"></span></div><strong>' + n + '</strong></div>';
    }).join('') + '</div><p>Quantidade de atendimentos por canal, em um total de oito registros.</p>')) +
    section('Agenda mensal', card('<h3>Dezembro de 2026</h3>' + agenda() + button('Prévia do lembrete', 'invite-preview'))) +
    section('Galeria de visualizações', chartGallery());
}

function emailPage() {
  return section('Biblioteca de modelos', '<div class="qx-email-layout"><div class="qx-email-menu">' + emailModels.map(([name,
        when
      ], i) => '<button type="button" data-qx-action="email-' + i + '"><span>' + name + '</span><small>' + when +
      '</small></button>').join('') + '</div><div class="qx-card"><div class="qx-row">' + button('Copiar HTML', 'copy-email') +
    button('Baixar HTML', 'download-email') +
    '</div><article class="qx-mail" data-email-preview></article><small data-email-status role="status"></small></div></div>');
}

function application() {
  return section('Estados da aplicação', '<div class="qx-grid">' + Object.entries(estadosHttp).map(([code, estado]) =>
      card('<small>HTTP ' + code + '</small><h3>' + estado.titulo + '</h3><p>' + estado.mensagem + '</p>' +
        '<a class="qx-btn" href="/erros/' + code + '/">Abrir página ' + code + '</a>')).join('') + '</div>') +
    section('Páginas do site',
      '<ul class="qx-rows">'+paginas.map(({titulo,rota})=>'<li><span>'+titulo+'<br><code>'+rota+'</code></span><a href="'+rota+'">Abrir</a></li>').join('')+'</ul>' + '<p><a href="/compliance/registro/?demonstracao=1">Experimentar o formulário com dados fictícios</a></p>'
      );
}
const chapters = {
  formularios: forms,
  componentes: library,
  widgets,
  'empty-states': emptyStates,
  dashboards,
  emails: emailPage,
  aplicacao: application
};
export function renderExample(slug) {
  return chapters[slug] ? '<div class="chapter-examples">' + demoNote + chapters[slug]() + dialog + '</div>' : '';
}

function bindForms(root) {
  bindValues(root);
  const q = s => root.querySelector(s),
    editor = q('[data-form-editor]'),
    collection = q('[data-collection]');
  const list = [
    [units[0], 'Portal', '2026-12-16', '09:00']
  ];

  function show(view) {
    const edit = view === 'editor';
    editor.hidden = !edit;
    collection.hidden = edit;
    setPressed(root, 'form-', edit ? 'form-editor' : 'form-collection');
  }

  function rows() {
    const match = list.filter(x => norm(x[0]).includes(norm(q('[data-collection-filter]').value)));
    q('[data-collection-list]').innerHTML = match.length ? match.map(([unit, channel, date, time]) => '<li><span>' + escapeText(
        unit) + '<br><small>' + escapeText(channel) + '</small></span><span>' + escapeText(date.split('-').reverse().join(
      '/')) + ' · ' + escapeText(time) + '</span></li>').join('') : '<li>Nenhuma unidade encontrada.</li>';
  }
  q('[data-chat]').addEventListener('submit', e => {
    e.preventDefault();
    q('[data-chat-result]').textContent = 'Mensagem de teste: ' + new FormData(e.target).get('message');
    e.target.reset();
  });
  editor.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(editor);
    list.unshift(['unit', 'channel', 'date', 'time'].map(key => String(f.get(key))));
    notify('sucesso', 'Exemplo adicionado à coleção desta sessão.');
    q('[data-collection-filter]').value = '';
    rows();
    show('collection');
  });
  q('[data-collection-filter]').addEventListener('input', rows);
  q('[data-upload]').addEventListener('change', e => {
    q('[data-file-status]').textContent = e.target.files?.[0]?.name || 'Nenhum arquivo selecionado.';
  });
  const review = Array.from(root.querySelectorAll('[data-review]'));
  review.forEach(box => box.addEventListener('change', () => {
    q('[data-review-progress]').textContent = review.filter(x => x.checked).length + ' de 2 etapas concluídas.';
  }));
  q('[data-stage]').addEventListener('change', e => {
    q('[data-stage-preview]').textContent = 'Protocolo de exemplo · ' + e.target.value;
  });
  show('editor');
  rows();
  return key => {
    if (key === 'form-editor' || key === 'form-collection') show(key.slice(5));
  };
}

function setPressed(root, prefix, active) {
  root.querySelectorAll('[data-qx-action^="' + prefix + '"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset
    .qxAction === active)));
}

function bindLibrary(root) {
  const q = s => root.querySelector(s);
  let page = 0;
  const size = 18;
  const update = () => {
    const filter = q('[data-icon-filter]').value;
    const query = norm(q('[data-icon-search]').value);
    const filtered = iconCatalog.filter(({id, label, category}) =>
      (filter === 'Todos' || filter === category) && norm([label, category, id].join(' ')).includes(query.trim()));
    const pages = Math.max(1, Math.ceil(filtered.length / size));
    page = Math.min(Math.max(page, 0), pages - 1);
    q('[data-icon-prev]').disabled = page === 0;
    q('[data-icon-next]').disabled = page >= pages - 1;
    q('[data-icons]').innerHTML = filtered.slice(page * size, (page + 1) * size)
      .map(({id, label}) => '<figure>' + catalogIcon(id) + '<figcaption>' + label + '</figcaption></figure>').join('');
    q('[data-icon-count]').textContent = filtered.length ? filtered.length + ' ícones · Página ' + (page + 1) + ' de ' + pages :
      'Nenhum ícone encontrado.';
  };
  const filterIcons = () => {
    page = 0;
    update();
  };
  q('[data-icon-prev]').addEventListener('click', () => {
    page--;
    update();
  });
  q('[data-icon-next]').addEventListener('click', () => {
    page++;
    update();
  });
  q('[data-icon-search]').addEventListener('input', filterIcons);
  q('[data-icon-filter]').addEventListener('change', filterIcons);
  update();
  bindFeedback(root.querySelector('.alert-panel'));
  const content = ['Carregando informações…', 'A coleção está vazia.', 'Não foi possível carregar as informações.',
    'Seu perfil precisa de permissão para visualizar esta área.'
  ];
  return key => {
    if (key === 'library-dialog') openExampleDialog(root, 'Dados da unidade', '<h3>' + units[0] +
      '</h3><p>Unidade demonstrativa para consulta de informações institucionais.</p>');
    if (key.startsWith('content-')) {
      q('[data-content-sample]').textContent = content[Number(key.slice(8))];
      setPressed(root, 'content-', key);
    }
  };
}

function openExampleDialog(root, title, html, style = '') {
  const dlg = root.querySelector('[data-qx-dialog]');
  dlg.className = 'qx-dialog ' + style;
  dlg.querySelector('h2').textContent = title;
  dlg.querySelector('[data-qx-body]').innerHTML = html;
  if (!dlg.open) dlg.showModal();
}

function bindWidgets(root) {
  const input = root.querySelector('[data-widget-title]'),
    frame = root.querySelector('[data-widget-frame]');
  input.addEventListener('input', () => {
    root.querySelector('[data-widget-preview]').textContent = input.value.trim() || 'Prévia do título';
  });
  setPressed(root, 'width-', 'width-0');
  const trigger = root.querySelector('[data-qx-action="widget-popover"]'),
    pop = root.querySelector('[data-popover]'),
    tipButton = root.querySelector('[data-tip]'),
    tip = root.querySelector('[role=tooltip]');
  const closePop = (restore = false) => {
    pop.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) trigger.focus();
  };
  const tipHolder = tipButton.parentElement;
  let tipBlocked = false;

  function showTip() {
    if (!tipBlocked) tip.hidden = false;
  }

  function hideTip() {
    tip.hidden = true;
  }
  tipHolder.addEventListener('pointerenter', () => {
    tipBlocked = false;
    showTip();
  });
  tipHolder.addEventListener('pointerleave', () => {
    if (document.activeElement !== tipButton) hideTip();
  });
  tipButton.addEventListener('focus', () => {
    tipBlocked = false;
    showTip();
  });
  tipButton.addEventListener('blur', () => {
    tipBlocked = false;
    hideTip();
  });
  tipButton.addEventListener('click', () => {
    tipBlocked = false;
    showTip();
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!pop.hidden) closePop(true);
    if (!tip.hidden) {
      tipBlocked = true;
      hideTip();
    }
  });
  root.addEventListener('click', event => {
    if (!pop.hidden && !trigger.parentElement.contains(event.target)) closePop();
  });
  trigger.parentElement.addEventListener('focusout', event => {
    if (!trigger.parentElement.contains(event.relatedTarget)) closePop();
  });
  return key => {
    if (key === 'widget-popover') {
      if (pop.hidden) {
        pop.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        pop.querySelector('input').focus();
      } else closePop(true);
    }
    if (key === 'widget-apply') {
      root.querySelector('[data-unit-list]').textContent = (pop.querySelector('input').checked ? [units[1], units[3]] : units)
        .join(' · ');
      closePop(true);
    }
    if (key === 'widget-account') openExampleDialog(root, 'Conta de exemplo', '<p>Perfil de demonstração · Beneficiário A</p>');
    if (key === 'widget-notices') openExampleDialog(root, 'Notificações de exemplo',
      '<ul><li>Um novo comunicado está disponível.</li><li>O lembrete de agendamento foi atualizado.</li></ul>');
    if (key.startsWith('width-')) {
      frame.style.maxWidth = ['100%', '36rem', '20rem'][Number(key.slice(6))];
      setPressed(root, 'width-', key);
    }
    if (key === 'widget-popup') openExampleDialog(root, 'Confirmação de exemplo',
      '<p>O conteúdo da página permanece disponível ao fechar esta janela.</p>');
    if (key === 'widget-drawer') openExampleDialog(root, 'Detalhes da unidade', '<small>Unidade de exemplo</small><h3>' + units[
      0] + '</h3><p>Canal de atendimento presencial desta demonstração.</p>', 'drawer');
    if (key === 'widget-sheet') openExampleDialog(root, 'Visualização da lista',
      '<label class="qx-check"><input type="checkbox" aria-describedby="qx-painel-fav-ajuda"> Somente unidades favoritas</label><p id="qx-painel-fav-ajuda">Marque para mostrar apenas as unidades favoritas nesta demonstração.</p>',
      'sheet');
  };
}

function bindEmpty(root) {
  const grid = root.querySelector('[data-empty-grid]');
  root.querySelector('[data-qx-action="empty-full"]').setAttribute('aria-pressed', 'true');
  root.querySelector('[data-qx-action="empty-compact"]').setAttribute('aria-pressed', 'false');
  return key => {
    if (key === 'empty-full' || key === 'empty-compact') {
      grid.classList.toggle('compact', key === 'empty-compact');
      for (const id of ['empty-full', 'empty-compact']) root.querySelector('[data-qx-action="' + id + '"]').setAttribute(
        'aria-pressed', String(id === key));
    }
    if (key.startsWith('empty-act-')) {
      const i = Number(key.slice(10));
      const host = grid.children[i];
      host.innerHTML = '<div class="qx-empty"><div class="qx-illustration">' + icon(states[i][2]) + '</div><p role="status">' +
        states[i][4] + '</p>' + button('Restaurar exemplo', 'empty-reset-' + i) + '</div>';
      host.querySelector('button').focus();
    }
    if (key.startsWith('empty-reset-')) {
      const i = Number(key.slice(12)),
        [title, body, img, act] = states[i],
        host = grid.children[i];
      host.innerHTML = emptyBox(title, body, img, 'empty-act-' + i, act);
      host.querySelector('button').focus();
    }
  };
}

function bindDashboards(root) {
  const q = s => root.querySelector(s);
  let view = 'list';

  function update() {
    const term = norm(q('[data-record-search]').value),
      status = q('[data-record-filter]').value;
    const results = records.filter(r => (status === 'Todas as situações' || r[2] === status) && norm(r[0] + ' ' + r[1]).includes(
      term));
    const el = q('[data-records]');
    el.className = view === 'grid' ? 'qx-grid' : 'qx-rows';
    el.innerHTML = results.length ? results.map(([name, unit, st]) => '<div class="' + (view === 'grid' ? 'qx-card' :
      'qx-record') + '"><span><strong>' + name + '</strong><br><small>' + unit + '</small></span><span class="qx-badge">' + st +
      '</span></div>').join('') : emptyBox('Nenhum registro encontrado', 'Tente outra unidade ou situação.', 'busca');
    setPressed(root, 'records-', 'records-' + view);
  }

  function selectDay(day) {
    const matches = records.filter(r => r[3] === day);
    q('[data-calendar-summary]').textContent = day + ' de dezembro · ' + (matches.length ? matches.map(r => r[4] + ' ' + r[1] +
      ' (' + r[2] + ')').join(' / ') : 'Nenhum atendimento agendado.');
    setPressed(root, 'day-', 'day-' + day);
  }
  q('[data-record-search]').addEventListener('input', update);
  q('[data-record-filter]').addEventListener('change', update);
  update();
  selectDay(16);
  return key => {
    if (key === 'invite-preview') openExampleDialog(root, 'Lembrete de agendamento',
      '<p>Modelo de comunicação</p><p>Consulte a data, a unidade e as orientações de atendimento no portal do beneficiário.</p>'
      );
    if (key.startsWith('records-')) {
      view = key.slice(8);
      update();
    }
    if (key.startsWith('day-')) selectDay(Number(key.slice(4)));
  };
}

function emailHtml(model) {
  const [, , subject, body, action] = model;
  return '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    subject +
    '</title><body style="margin:0;background:#f6f4f4;font:16px Arial,sans-serif;color:#222"><main style="max-width:540px;margin:32px auto;background:white;border-top:6px solid #bb1e2d;padding:32px"><p style="color:#a91930;font-weight:bold">Quallity Pró Saúde</p><h1>' +
    subject + '</h1><p>Olá, pessoa beneficiária.</p><p>' + body + '</p><p style="color:#a91930;font-weight:bold">' + action +
    '</p><hr><small>Modelo demonstrativo. O destino da ação deve ser definido antes do uso.</small></main></body></html>';
}

function bindEmails(root) {
  const q = s => root.querySelector(s);
  let current = 0;

  function update() {
    const [, , subject, body, action] = emailModels[current];
    q('[data-email-preview]').innerHTML = '<div class="qx-mail-brand">Quallity <small>pró saúde</small></div><h3>' + subject +
      '</h3><p>Olá, pessoa beneficiária.</p><p>' + body + '</p><span class="qx-badge">' + action +
      '</span><hr><small>Prévia demonstrativa. O destino da ação deve ser definido antes do uso.</small>';
    q('[data-email-status]').textContent = '';
    setPressed(root, 'email-', 'email-' + current);
  }
  update();
  return async key => {
    if (key.startsWith('email-')) {
      current = Number(key.slice(6));
      update();
    }
    if (key === 'copy-email') {
      const html = emailHtml(emailModels[current]);
      try {
        await navigator.clipboard.writeText(html);
        q('[data-email-status]').textContent = 'HTML copiado.';
      } catch {
        openExampleDialog(root, 'Copiar HTML', '<label>Código do modelo<textarea readonly placeholder="O código do modelo aparece aqui"></textarea></label>');
        const txt = root.querySelector('dialog textarea');
        txt.value = html;
        txt.focus();
        txt.select();
      }
    }
    if (key === 'download-email') {
      const url = URL.createObjectURL(new Blob([emailHtml(emailModels[current])], {
        type: 'text/html;charset=utf-8'
      }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'quallity-modelo-' + (current + 1) + '.html';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      q('[data-email-status]').textContent = 'Download do modelo solicitado.';
    }
  };
}
const binders = {
  formularios: bindForms,
  componentes: bindLibrary,
  widgets: bindWidgets,
  'empty-states': bindEmpty,
  dashboards: bindDashboards,
  emails: bindEmails
};
export function bindExample(slug, root) {
  const examples = root.matches?.('.chapter-examples') ? root : root.querySelector('.chapter-examples');
  if (!examples || !binders[slug] || examples.dataset.qxBound) return;
  examples.dataset.qxBound = slug;
  const activate = binders[slug](examples);
  examples.addEventListener('click', e => {
    const b = e.target.closest('[data-qx-action]');
    if (b && examples.contains(b)) activate(b.dataset.qxAction);
  });
}
