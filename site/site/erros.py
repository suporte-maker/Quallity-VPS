"""Páginas de recuperação do portal e catálogo compartilhado com o Design System."""
from componentes import CONTATO, cta, data, esc, icon, link

ESTADOS = data('erros')


def busca(paginas):
    keywords = {
        '/area-do-beneficiario/': 'carteirinha boleto segunda via telemedicina',
        CONTATO: 'ouvidoria atendimento telefone ajuda suporte',
        '/simule-seu-plano/': 'cotação contratar preço simulador',
        '/compliance/registro/': 'denúncia relato comitê ética',
        data('servicos')['directory']['source']: 'hospital clínica médico especialidade',
        '/trabalhe-conosco/': 'emprego vagas carreira',
    }
    items = []
    for rota, titulo in paginas.items():
        nome = 'Página inicial' if rota == '/' else titulo
        terms = esc(keywords.get(rota, ''))
        items.append(f'<li data-termos="{terms}">' + link(nome, rota) + '</li>')
    return ('<section class="error-search" aria-labelledby="busca-titulo"><h2 id="busca-titulo">Pesquisar páginas</h2>'
            '<form role="search" data-page-search hidden><label for="busca-pagina">Nome da página ou serviço</label>'
            '<div><input type="search" id="busca-pagina" placeholder="Ex.: Rede credenciada" autocomplete="off">'
            '<button class="pill outline" type="submit">Pesquisar</button></div></form>'
            '<p data-search-status role="status"></p><ul data-page-results>' + ''.join(items) + '</ul></section>')


def error_page(code, paginas):
    estado = ESTADOS[code]
    if code == '401':
        actions = cta('Entrar como beneficiário', data('acessos')['beneficiary'][0]['href']) + cta('Acessos do parceiro', '/area-do-parceiro/', 'outline')
    elif code == '403':
        actions = cta('Falar com o atendimento', CONTATO) + cta('Página inicial', '/', 'outline')
    elif code == '404':
        actions = cta('Página inicial', '/') + cta('Falar com o atendimento', CONTATO, 'outline')
    else:
        actions = '<a class="pill primary" href="/" data-retry>Tentar novamente</a>' + cta('Canais de atendimento', CONTATO, 'outline')
    return (f'<section class="error-view" data-http="{code}"><div class="error-layout">'
            f'<div class="error-emblem" aria-hidden="true">{icon(estado["icone"])}<span>{code}</span></div>'
            f'<div class="error-copy"><small>HTTP {code}</small><h1>{esc(estado["titulo"])}</h1>'
            f'<p>{esc(estado["mensagem"])}</p><div class="actions">{actions}</div></div></div>'
            + (busca(paginas) if code == '404' else '') + '</section>')
