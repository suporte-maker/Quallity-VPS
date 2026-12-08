"""Páginas institucionais e de transparência da Quallity."""
from componentes import ROOT, CONTATO, accordion_links, cta, data, esc, link, p, section

def reading(title, content):
    return section(title, content, 'reading institutional', level='h1')

def document(title, name):
    return reading(title, (ROOT / 'site/modelos' / (name+'.html')).read_text(encoding='utf8'))

def resultados():
    pages = {}
    names = {'IDQS':'Qualidade em Atenção à Saúde', 'IDGA':'Garantia de Acesso',
             'IDSM':'Sustentabilidade no Mercado', 'IDGR':'Gestão de Processos e Regulação'}
    for item in data('idss'):
        title = 'IDSS '+str(item['ano'])
        scores = ''.join(f'<div><dt>{esc(names[k])} ({k})</dt><dd>{esc(v)}</dd></div>' for k,v in item['dimensoes'].items())
        content = (p('Índice de Desempenho da Saúde Suplementar · Ano-base '+str(item['base']))
            +f'<div class="score"><span>Nota da Quallity Pró Saúde</span><strong>{esc(item["nota"])}</strong></div>'
            +'<h2>Desempenho por dimensão</h2><dl class="indicator-list">'+scores+'</dl>'
            +'<h2>Publicação da ANS</h2>'+p('Localize a operadora pelo registro ANS 418170.')
            +accordion_links(item['documentos'])+'<div class="actions">'+cta('Consultar outras edições','/publicacoes/','outline')+'</div>')
        pages['/idss-'+str(item['ano'])+'/']=(title,reading(title,content))
    return pages

def institucional():
    history = (p('A Quallity Pró Saúde nasceu em Brasília. Há mais de 20 anos, atende o Distrito Federal, do Plano Piloto às regiões administrativas, por meio de médicos, clínicas e hospitais credenciados.')
        +'<img class="institutional-photo" src="/assets/photos/historia.webp" alt="Quallity Pró Saúde em Brasília" loading="lazy">'
        +'<h2>Como cuidamos</h2>'+p('Nossa missão é integrar o cuidado para promover saúde e qualidade de vida. Da prevenção ao acompanhamento dos procedimentos, orientamos nossa atuação pela qualidade e pela ética.')
        +'<div class="actions">'+cta('Consultar rede credenciada',data('servicos')['directory']['source'])+cta('Falar com a Quallity',CONTATO,'outline')+'</div>')
    tele = (p('O atendimento por telemedicina fica no aplicativo Quallity Pró Saúde. Acesse com seus dados de beneficiário e selecione o serviço de telemedicina.')
        +'<h2>Acesse pelo celular ou tablet</h2>'+p('No iPhone ou iPad, procure Quallity Pró Saúde na App Store. No Android, encontre o aplicativo no Google Play.')
        +'<div class="actions app-links" data-mobile-app hidden>'+cta('App Store','https://apps.apple.com/br/app/quallity-pro-saude/id6468810517')+cta('Google Play','https://play.google.com/store/apps/details?id=com.facilinformatica.facgeoquallity','outline')+'</div>'
        +'<h2>Precisa de ajuda para acessar?</h2>'+cta('Falar com o atendimento',CONTATO,'outline'))
    copart=(p('Nos planos com coparticipação, a cobrança depende do procedimento utilizado e das condições do seu contrato.')
        +'<h2>Consulte seu procedimento</h2>'+p('O guia de setembro de 2026 reúne os grupos de cobrança e a relação de procedimentos por código TUSS. Ao abrir o PDF, pesquise pelo nome do procedimento ou pelo código.')
        +cta('Abrir guia de coparticipação (PDF)','/assets/documentos/coparticipacao/guia-2026-09.pdf')
        +'<h2>Atendimento</h2>'+link('(61) 3044-4401','tel:+556130444401','text-link'))
    docs=next(group['items'] for group in data('servicos')['publications']['groups'] if group['name']=='Reajustes')
    rates=p('Selecione o período e a modalidade do plano para consultar o comunicado correspondente.')+accordion_links([d for d in docs if d['url'].endswith('.pdf')])+cta('Falar sobre meu plano',CONTATO,'outline')
    acessos = data('acessos')['beneficiary']
    canal = next(item for item in acessos if item['href']=='/cancelamento/')
    cancelamento = (p('Use o serviço de cancelamento da Quallity. Se o portal estiver indisponível ou você precisar de orientação, fale com o SAC 24h.')
        +'<div class="actions">'+cta('Acessar serviço de cancelamento',canal['portal'])+cta('Ligar para o SAC 0800 960 4401','tel:08009604401','outline')+'</div>')
    app = next(item['href'] for item in acessos if item['label']=='Como acessar o App')
    guia_tele = 'https://drive.google.com/file/d/1wiXKhplaypj5SuU_klhBEzB2ub-BVviJ/view'
    tele += '<div class="actions">'+cta('Abrir manual de telemedicina',guia_tele,'outline')+'</div>'
    manuais = accordion_links([{'title':'Manual de contratação','url':'/assets/documentos/manuais/manual-de-contratacao.pdf'},
        {'title':'Como acessar o aplicativo','url':app},{'title':'Passo a passo da telemedicina','url':guia_tele}])
    return {'/cancelamento/':('Cancelamento do plano',reading('Cancelamento do plano',cancelamento)),
            '/manuais/':('Manuais do beneficiário',reading('Manuais do beneficiário',manuais)),
            '/nossa-historia/':('Nossa história',reading('Nossa história',history)),
            '/telemedicina/':('Telemedicina',reading('Telemedicina',tele)),
            '/coparticipacao/':('Coparticipação',reading('Coparticipação',copart)),
            '/reajustes/':('Reajustes dos planos',reading('Reajustes dos planos',rates)),
            '/politica-de-privacidade/':('Aviso de Privacidade',document('Aviso de Privacidade','priv')),
            '/politica-de-cookies/':('Política de Cookies',document('Política de Cookies','cookies')),
            '/programa-de-integridade/':('Programa de Integridade',document('Programa de Integridade','integridade')),
            **resultados()}
