"""Variações WebP locais, selecionadas pelo navegador segundo o espaço e a densidade da tela."""
import json
import re
from html import escape
from html.parser import HTMLParser

class Imagem(HTMLParser):
    def handle_starttag(self, tag, attrs):
        self.attrs = dict(attrs)


def catalogo(dist):
    assets = dist / 'assets'
    catalog = {}
    for grupo in ('photos', 'portal', 'brand'):
        for origem in sorted((assets / grupo).iterdir()):
            if origem.suffix not in {'.webp', '.png'}:
                continue
            pasta = assets / 'responsivas' / grupo
            arquivos = sorted(pasta.glob(origem.stem + '-*.webp'), key=lambda p: int(p.stem.rsplit('-', 1)[1]))
            if not arquivos:
                raise ValueError(f'Faltam imagens responsivas de {origem.name}')
            catalog['/' + origem.relative_to(dist).as_posix()] = ', '.join(
                f'/{p.relative_to(dist).as_posix()} {p.stem.rsplit("-", 1)[1]}w' for p in arquivos)
    return catalog


def tamanho(a):
    src = a['src']
    cls = a.get('class', '').split()
    if 'hero-portrait' in cls or 'folhagem' in cls:
        return '(max-width: 52rem) 100vw, 61vw'
    if 'hero-art' in cls or 'offer-art' in cls:
        if src.endswith(('/plano-dentista-protegida.webp','/lev-hero.webp')):
            return '(max-width: 44rem) 100vw, (max-width: 90rem) 55vw, 49.5rem'
        return '(max-width: 90rem) 100vw, 90rem'
    if 'hero-mark' in cls or src.endswith(('lev-marca.webp', 'gestar-marca.webp', '/gestar.png')):
        return '240px'
    if '/brand/' in src:
        return a.get('width', '113') + 'px'
    if '/photos/' in src and src.rsplit('/', 1)[1] in ('adesao.webp', 'odontologico.webp', 'empresarial.webp'):
        return '(max-width: 40rem) 90vw, (max-width: 62rem) 44vw, min(30vw, 460px)'
    if 'stories-photo' in cls:
        return 'min(92vw, 832px)'
    if 'program-person' in cls:
        return '(max-width: 44rem) 48vw, 24vw'
    return '(max-width: 44rem) 92vw, min(50vw, 720px)'


def enriquecer(html, imagens):
    def aplicar(match):
        parser = Imagem()
        tag = match.group()
        parser.feed(tag)
        a = parser.attrs
        src = a.get('src', '')
        if src not in imagens:
            return tag
        sizes = tamanho(a)
        if a.get('loading') == 'lazy' and 'width' in a and 'height' in a:
            sizes = 'auto, ' + sizes
        # Permite reconstruir também o HTML do índice do manual sem duplicar atributos.
        tag = re.sub(r'\s+(?:srcset|sizes)="[^"]*"', '', tag)
        return tag[:-1] + f' sizes="{sizes}" srcset="{escape(imagens[src], quote=True)}">'
    return re.sub(r'<img\b[^>]*>', aplicar, html, flags=re.I)


def gerar_catalogo_js(dist, imagens):
    # Apenas imagens que o manual e o carrossel inserem ou alteram depois da carga inicial.
    dinamicas = {src: val for src, val in imagens.items() if '/brand/' in src or
                 src.endswith(('/centro-clinico.webp', '/hospital.webp'))}
    (dist/'imagens.js').write_text('export const variantes = ' + json.dumps(dinamicas, ensure_ascii=False, indent=2) + ';\n', encoding='utf8')
