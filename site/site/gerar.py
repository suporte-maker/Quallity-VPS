"""Reconstrói as páginas do portal com Python 3, sem dependências externas."""
from componentes import *
from institucional import institucional
from formularios import candidatura, questionario
from planos import plan_page, cotacao
from programas import programa, nucleo
from servicos import faq, publicacoes, contatos, carreiras, compliance, registro
from xml.etree import ElementTree
from manual import build_manual
from imagens import catalogo, enriquecer, gerar_catalogo_js
from orientacao import verificar_orientacoes
from erros import ESTADOS, error_page

MENU=data('acessos')
REDE=data('servicos')['directory']
GUIA=REDE['source']
NAMES={'usuario':'doctor','usuarios':'care','lista':'form','manual':'book','grafico':'layers','documento':'file','celular':'tele','mensagem':'mail','boleto':'boleto','imposto':'coins','saude':'heartpulse','rede':'hospital','dente':'dental','empresa':'hospital','credenciado':'badge','quallity':'brand'}
def mega(key,title,opened):
    entries=MENU[key]
    links=''.join(f'<a href="{esc(e["href"])}">'+icon(NAMES[e['icon']])+f'<span>{esc(e["label"])}</span></a>' for e in entries)
    tone='primary' if key=='beneficiary' else 'outline'
    return f'<details class="dropdown mega {key}"{" open" if opened==key else ""}><summary class="pill {tone}">{title}</summary><div class="dropdown-list mega-list">{links}</div></details>'
def menu(label,entries):
    return '<details class="dropdown"><summary>'+label+'</summary><div class="dropdown-list">'+''.join(link(k,v) for k,v in entries)+'</div></details>'
def header(opened):
    plans=[('Empresarial',PLANOS+'empresarial/'),('Adesão',PLANOS+'adesao/'),('Odontológico',PLANOS+'odontologico/'),('Simule seu plano',COTAR)]
    help=[('Contatos',CONTATO),('Ouvidoria',CONTATO+'#ouvidoria'),('Perguntas frequentes','/perguntas-frequentes/'),('Programas de Saúde (NAC)',NAC),('Publicações','/publicacoes/'),('Manuais','/manuais/'),('Trabalhe conosco','/trabalhe-conosco/')]
    nav=link('Quem Somos','/nossa-historia/')+link('Compliance',COMPLIANCE)+menu('Nossos Planos',plans)+link('Rede Credenciada',GUIA)+menu('Atendimento',help)+mega('beneficiary','Sou beneficiário',opened)+mega('partner','Sou parceiro',opened)
    return ('<a class="skip" href="#principal">Pular para o conteúdo</a><header class="masthead"><div class="mast-inner">'
     +'<a class="logo" href="/" aria-label="Quallity Pró Saúde, início"><img src="/assets/brand/color.png" width="130" height="53" alt="Quallity Pró Saúde"></a>'
     +f'<button id="mobile-menu" aria-label="Abrir menu" aria-controls="primary-nav" aria-expanded="{str(bool(opened)).lower()}">'+icon('menu')+'</button>'
     +f'<nav id="primary-nav" aria-label="Menu principal" class="{"open" if opened else ""}">{nav}</nav></div></header>')
def home(effect=False):
    content=(ROOT/'site/modelos/home.html').read_text(encoding='utf8')
    promo=('<div class="hero-slide promo-panel"'+('' if effect else ' inert')+'><div class="promo-faces">'+img('gestar-hero.webp','')+img('lev-hero.webp','')+'</div><div class="promo-content"><h2>Conheça nossos programas exclusivos</h2><div class="promo-actions">'+cta('Quallity +Gestar','/programas/mais-gestar/','light')+cta('Quallity +Lev','/programas/mais-lev/','light')+'</div></div></div>')
    controls='<div class="hero-switch"><button type="button" data-hero="0" aria-label="Ver apresentação da Quallity" aria-pressed="'+str(not effect).lower()+'"></button><button type="button" data-hero="1" aria-label="Ver programas exclusivos" aria-pressed="'+str(effect).lower()+'"></button></div>'
    content=content.replace('<!-- paineis-da-abertura -->',promo+controls)
    if effect:content=content.replace('src="/assets/photos/centro-clinico.webp"','src="/assets/photos/hospital.webp"').replace('Fachada do Centro Clínico Mantevida','Entrada hospitalar da rede credenciada').replace('Unidade 1 de 2','Unidade 2 de 2').replace('class="hero-slide hero-intro"','class="hero-slide hero-intro" inert').replace('<h2>Conheça nossos programas exclusivos</h2>','<h1>Conheça nossos programas exclusivos</h1>')
    return content.replace('{{guia_rede}}', esc(GUIA))
routes={'/':('A saúde ao alcance de todos',home()),'/home-effect/':('Programas exclusivos',home(True)), '/area-do-beneficiario/':('Área do beneficiário',home()),'/area-do-parceiro/':('Área do parceiro',home()),COTAR:('Simule seu plano',cotacao()),NAC:('Núcleo de Assistência aos Crônicos',nucleo()),CONTATO:('Contatos',contatos()),'/perguntas-frequentes/':('Perguntas frequentes',faq()),'/publicacoes/':('Publicações',publicacoes()),'/trabalhe-conosco/':('Trabalhe conosco',carreiras()),COMPLIANCE:('Compliance',compliance()),REGISTRO:('Formulário de registro',registro()),REGISTRO+'confirmacao/':('Confirmação do registro',registro(True))}
for slug,title in [('empresarial','Empresarial'),('adesao','Adesão'),('odontologico','Odontológico')]:routes[PLANOS+slug+'/']=(title,plan_page(slug))
for slug,title in [('lev','Quallity +Lev'),('gestar','Quallity +Gestar')]:routes['/programas/mais-'+slug+'/']=(title,programa(slug))
routes.update(institucional())
routes['/trabalhe-conosco/candidatura/']=('Envie seu currículo',candidatura())
routes['/questionario-ans/']=('Questionário de satisfação ANS',questionario())
def build():
    build_manual()
    dist = ROOT / 'dist'
    imagens = catalogo(dist)
    gerar_catalogo_js(dist, imagens)
    indice = dist / 'design-system/fundamentos/index.html'
    indice.write_text(enriquecer(indice.read_text(encoding='utf8'), imagens), encoding='utf8')
    footer=(ROOT/'site/modelos/rodape.html').read_text(encoding='utf8')
    footer = footer.replace('{{guia_rede}}', esc(GUIA)).replace('{{alteracoes_rede}}', esc(REDE['updates']))
    destinos = {rota: titulo for rota, (titulo, _) in routes.items()}
    destinos[GUIA] = 'Rede credenciada'
    error_routes = {f'/erros/{code}/': (estado['titulo'], error_page(code, destinos))
                    for code, estado in ESTADOS.items()}
    for route,(title,content) in {**routes, **error_routes}.items():
        opened={'/area-do-beneficiario/':'beneficiary','/area-do-parceiro/':'partner'}.get(route)
        markup=(f'<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{esc(title)} – Quallity Pró Saúde. Planos e atendimento no Distrito Federal."><title>Quallity Pró Saúde | {esc(title)}</title><link rel="icon" href="/assets/brand/favicon.png">'
          +''.join(f'<link rel="stylesheet" href="/{css}.css">' for css in ('base','home','portal'))
          + ('<meta name="robots" content="noindex,follow">' if route in error_routes else '')
          +'<script type="module" src="/home.js"></script><script type="module" src="/portal.js"></script></head><body>'
          +header(opened)+'<main id="principal">'+content+'</main>'+footer+'</body></html>\n')
        markup = enriquecer(markup, imagens)
        target=ROOT/'dist'/route.strip('/')/'index.html';target.parent.mkdir(exist_ok=True,parents=True);target.write_text(markup,encoding='utf8')
        if route == '/erros/404/':
            (ROOT/'dist/404.html').write_text(markup, encoding='utf8')
    (ROOT/'dist/design-system/erros.js').write_text('export const estadosHttp = '+json.dumps(ESTADOS,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
    # Favoritos e links antigos também chegam ao guia em hospedagens estáticas.
    legado = dist / 'rede-credenciada/index.html'
    legado.parent.mkdir(parents=True, exist_ok=True)
    legado.write_text(
        '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'
        f'<meta http-equiv="refresh" content="0;url={esc(GUIA)}">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<link rel="canonical" href="{esc(GUIA)}"><title>Rede credenciada | Quallity Pró Saúde</title>'
        '</head><body><main>'+link('Abrir o guia da rede credenciada', GUIA)+'</main></body></html>\n',
        encoding='utf8')
    catalog = [{'titulo':title,'rota':route} for route,title in destinos.items()]
    (ROOT/'dist/design-system/paginas.js').write_text('export const paginas = '+json.dumps(catalog,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
    sprite = ElementTree.parse(ROOT/'dist/assets/icones.svg')
    icons = [{'id':symbol.attrib['id'], 'label':symbol.attrib['data-label'], 'category':symbol.attrib['data-category']}
             for symbol in sprite.getroot() if symbol.tag.endswith('}symbol')]
    icons.sort(key=lambda item: (item['category'], item['label']))
    (ROOT/'dist/design-system/icones.js').write_text('export const iconCatalog = '+json.dumps(icons,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
    verificar_orientacoes(ROOT/'dist')
    print(f'{len(routes)} telas e {len(error_routes)} páginas de erro geradas.')
if __name__=='__main__':build()
