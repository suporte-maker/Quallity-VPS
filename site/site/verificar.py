"""Confere rotas, fragmentos, ativos, formulários e correspondência entre telas e catálogo."""
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from xml.etree import ElementTree
from urllib.parse import urljoin, urlsplit
from componentes import ROOT, data
from orientacao import verificar_orientacoes
from erros import ESTADOS
from gerar import routes

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.urls, self.forms = [], [], []
        self.classes = Counter()
        self.redirecionamentos = []
    def handle_starttag(self,tag,items):
        attrs=dict(items)
        self.classes.update(attrs.get('class', '').split())
        if 'id' in attrs:self.ids.append(attrs['id'])
        for k in ('href','src'):
            if k in attrs:self.urls.append(attrs[k])
        if tag == 'img' and attrs.get('src', '').startswith(('/assets/brand/', '/assets/photos/', '/assets/portal/')):
            assert attrs.get('sizes') and attrs.get('srcset'), ('Imagem sem variantes', attrs['src'])
            larguras = []
            for item in attrs['srcset'].split(','):
                url, descritor = item.split()
                assert descritor.endswith('w') and descritor[:-1].isdigit(), (attrs['src'], item)
                larguras.append(int(descritor[:-1]))
                self.urls.append(url)
            assert len(larguras) >= 2 and larguras == sorted(set(larguras)), (attrs['src'], larguras)
        if tag=='meta' and attrs.get('http-equiv','').lower() == 'refresh':
            self.redirecionamentos.append(attrs.get('content'))
        if tag=='form':self.forms.append(attrs)

def verify():
    dist=ROOT/'dist'; pages={}
    for file in dist.rglob('index.html'):
        if file.relative_to(dist).parts[0] in ('client','server'): continue
        route='/'+file.parent.relative_to(dist).as_posix().strip('.')+'/'
        page=Page();page.feed(file.read_text(encoding='utf8'));pages[route.replace('//','/')]=page
    verificar_orientacoes(dist)
    assert len(pages) == len(routes) + 3 + len(ESTADOS) and '/gestao/' in pages
    for code in ESTADOS:
        assert f'/erros/{code}/' in pages
    assert (dist/'404.html').read_bytes() == (dist/'erros/404/index.html').read_bytes()
    symbols = {element.attrib['id'] for element in ElementTree.parse(dist/'assets/icones.svg').getroot()
               if element.tag.endswith('}symbol')}
    catalog_js = (dist/'design-system/icones.js').read_text(encoding='utf8')
    catalog = json.loads(catalog_js.removeprefix('export const iconCatalog = ').strip().removesuffix(';'))
    assert {item['id'] for item in catalog} == symbols and len(catalog) == len(symbols)
    assert all(item['label'] and item['category'] for item in catalog)
    alias_rede = '/rede-credenciada/'
    guia = data('servicos')['directory']['source']
    for route,page in pages.items():
        navegacao=page.urls+[form['action'] for form in page.forms if form.get('action')]
        navegacao += [valor.partition('=')[2] for valor in page.redirecionamentos]
        for href in navegacao:
            destino = urlsplit(urljoin('https://portal.test'+route, href))
            assert (destino.hostname or '').lower().rstrip('.') not in ('quallityprosaude.com.br','www.quallityprosaude.com.br'),(route,'Destino legado',href)
            assert (destino.netloc, destino.path.rstrip('/')) != ('portal.test', alias_rede.rstrip('/')), (route, 'Link intermediário da rede')
        if route == alias_rede:
            assert guia in page.urls and page.redirecionamentos == ['0;url='+guia], (route, 'Destino do guia')
            continue
        public = route != '/gestao/' and not route.startswith('/design-system/')
        if public:
            assert guia in page.urls, (route, 'Acesso direto à rede')
        assert page.classes['floating-tools'] == int(public), (route, 'Contêiner flutuante')
        assert page.classes['shortcut'] == (4 if public else 0), (route, 'Atalhos')
        assert {'cookies', 'consent', 'save-consent'}.isdisjoint(page.ids) and not page.classes['reopen'], (route, 'Controle de preferências obsoleto')
        counts=Counter(page.ids)
        assert all(v==1 for v in counts.values()),(route,'ID repetido',counts.most_common(1))
        for href in page.urls:
            url=urlsplit(urljoin('https://portal.test'+route,href))
            if url.netloc!='portal.test':continue
            if route == '/gestao/' and url.path == '/signin-with-chatgpt':continue
            if url.path == '/assets/icones.svg' and url.fragment:
                assert url.fragment in symbols, (route, href)
            if url.path in pages:
                if url.fragment and not url.path.startswith('/design-system/'):assert url.fragment in pages[url.path].ids,(route,href)
            else: assert (dist/url.path.lstrip('/')).is_file(),(route,href)
    for slug in ('gestar','lev'):
        assert any(f.get('action','').endswith('activehosted.com/proc.php') and f.get('method')=='post' for f in pages['/programas/mais-'+slug+'/'].forms)
    print(f'{len(pages)} páginas verificadas, incluindo erros HTTP, destinos internos, fragmentos, ativos e formulários.')
if __name__=='__main__':verify()
