"""Componentes do portal. Apenas dados editoriais locais são convertidos em HTML."""
from html import escape
from pathlib import Path
import json
import re
from orientacao import NATIVOS

ROOT = Path(__file__).resolve().parents[1]
ASSET = '/assets/portal/'
COTAR = '/simule-seu-plano/'
PLANOS = '/planos/'
NAC = '/nac/'
CONTATO = '/contatos/'
COMPLIANCE = '/compliance/'
REGISTRO = COMPLIANCE + 'registro/'
WEBPLAN = 'https://webplan.quallity.srv.br/GuiasTISS/Logon?tipodeacesso='
def data(name):
    return json.loads((ROOT/'site/dados'/f'{name}.json').read_text(encoding='utf8'))
def esc(value):
    return escape(str(value), quote=True)
def icon(name):
    return f'<svg class="icon" aria-hidden="true" focusable="false"><use href="/assets/icones.svg#{esc(name)}"></use></svg>'
def link(label, href, cls=''):
    return f'<a href="{esc(href)}" class="{esc(cls)}">{esc(label)}</a>'
def cta(label, href, tone='primary'):
    return link(label, href, 'pill '+tone)
def action(info,tone='primary'):
    return cta(info['label'], info['href'],tone) if info else ''
def img(name, alt='', cls='', eager=False):
    return f'<img class="{esc(cls)}" src="{ASSET}{esc(name)}" alt="{esc(alt)}" loading="{"eager" if eager else "lazy"}" decoding="async">'
def p(text):
    return f'<p>{esc(text)}</p>' if text else ''
def section(title,body,style='',id='',level='h2'):
    heading=f'<{level}>{esc(title)}</{level}>' if title else ''
    anchor=f' id="{esc(id)}"' if id else ''
    return f'<section class="band {esc(style)}"{anchor}><div class="measure">{heading}{body}</div></section>'
def faixa(photo, alt, copy, style, art_class, copy_class, eager=False):
    return (f'<section class="{esc(style)}"><div class="campaign-frame">'
            +img(photo,alt,art_class,eager)+f'<div class="campaign-copy {esc(copy_class)}">{copy}</div></div></section>')
def hero(title, photo, alt, *, copy='', buttons='', logo='',tone='red',label=''):
    mark=img(logo,label,'hero-mark',True) if logo else ''
    content=mark+f'<h1>{esc(title)}</h1>'+p(copy)+buttons
    return faixa(photo,alt,content,'page-hero '+tone,'hero-art','hero-inner',True)
def split(title,copy,photo,alt,buttons='',emphasis=''):
    return section('',f'<div class="split">{img(photo,alt)}<div><h2>{esc(title)}</h2>{p(copy)}'
                   + (f'<p><strong>{esc(emphasis)}</strong></p>' if emphasis else '')+buttons+'</div></div>')
def features(items, icons=()):
    out=[]
    for i,item in enumerate(items):
        text=('<strong>'+esc(item['title'])+'</strong>'+p(item['copy'])) if isinstance(item,dict) else esc(item)
        symbol=icons[i%len(icons)] if icons else 'badge'
        out.append(f'<li><span class="round-icon">{icon(symbol)}</span><div>{text}</div></li>')
    return '<ul class="features">'+''.join(out)+'</ul>'
def listing(items):
    return '<ul class="list">'+''.join(f'<li>{esc(t)}</li>' for t in items)+'</ul>'
def fold_icons():
    return '<span class="fold-icons" aria-hidden="true">'+icon('plus')+icon('minus')+'</span>'

def fold(title,body,opened=False):
    return f'<details class="fold"{" open" if opened else ""}><summary>{esc(title)}{fold_icons()}</summary><div>{body}</div></details>'
def field(name, label, kind='text', choices=(), required=True, autocomplete='', extra='', *, placeholder, hint_id=None):
    if not isinstance(placeholder, str) or not placeholder.strip():
        raise ValueError(f'O campo {label!r} requer uma orientação de preenchimento.')
    hint = esc(placeholder.strip())
    req = ' required' if required else ''
    ac = f' autocomplete="{esc(autocomplete)}"' if autocomplete else ''
    na = f'name="{esc(name)}"'
    help_text = ''
    guidance = f'placeholder="{hint}"'
    if kind in NATIVOS:
        ref = esc(hint_id or ('ajuda-' + re.sub(r'[^a-zA-Z0-9_-]+', '-', name).strip('-')))
        guidance = f'aria-describedby="{ref}"'
        help_text = f'<small id="{ref}" class="helper">{hint}</small>'
    if kind == 'radio':
        options = ''.join(f'<label class="pick"><input type="radio" {na} {guidance} value="{esc(choice)}"{req}> {esc(choice)}</label>' for choice in choices)
        return f'<fieldset><legend>{esc(label)}</legend>{help_text}<div class="picks">{options}</div></fieldset>'
    if kind == 'select':
        options = ''.join(f'<option>{esc(choice)}</option>' for choice in choices)
        ctrl = f'<select {na}{req}{extra}><option value="">{hint}</option>{options}</select>'
    elif kind == 'textarea':
        ctrl = f'<textarea {na} {guidance}{req} rows="5" maxlength="10000"{extra}></textarea>'
    else:
        ctrl = f'<input type="{esc(kind)}" {na} {guidance}{ac}{req}{extra}>'
    return f'<label class="field"><span>{esc(label)}</span>{ctrl}{help_text}</label>'
def contact_box(contact, title):
    phone = esc(contact['phoneHref'])
    email = esc(contact['email'])
    return section('', f"""
        <div class="nac-help-grid">
          <div class="nac-help-copy">
            <h2>{esc(title)}</h2>
            <p>Fale com a equipe do Núcleo de Assistência aos Crônicos da Quallity para saber mais sobre os programas e como participar.</p>
            <div class="actions">
              <a class="pill primary" href="{phone}">{icon('phone')}Ligar para o NAC</a>
              <a class="pill outline" href="mailto:{email}">{icon('mail')}Enviar e-mail</a>
            </div>
            <div class="nac-help-details">
              <p>{esc(contact['hours'])}</p>
              <p>Telefone: {esc(contact['phone'])}<br>E-mail: {email}</p>
            </div>
          </div>
          <img class="nac-photo" src="/assets/portal/atendimento-nac.webp" alt="Atendente com headset e uniforme vermelho" width="1440" height="912" loading="lazy" decoding="async">
        </div>""", 'nac-help', 'contato-nac')

def accordion_links(links):
    return '<ul class="doc-list">'+''.join('<li>'+link(i['title'],i['url'])+'</li>' for i in links)+'</ul>'
