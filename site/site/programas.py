from componentes import *

def form_program(d):
    f=d['form']
    controls=''.join(f'<input type="hidden" name="{esc(k)}" value="{esc(v)}">' for k,v in f['hidden'].items())
    for item in f['fields']:
        controls+=field(item['name'],item['label'],item['type'],item.get('choices',()),item.get('required',False),item.get('autocomplete',''), placeholder=item['placeholder'])
    return section('Inscreva-se gratuitamente no '+d['name'],
        f'<form class="fields" action="{esc(f["action"])}" method="post">{controls}<button class="pill primary" type="submit">Enviar inscrição</button></form>'
        +link('Acessar o formulário oficial',f['official'],'text-link'),'form-band','inscricao')

def programa(key):
    d=data(key); info=d['intro'];purpose=d['purpose'];benefits=d['benefits'];steps=d['steps']
    blocks=[hero(d['title'],d['image'],d['imageAlt'],logo=d['logo'],label=d['name'],buttons=action(d['action'],'light')),
            split(info['title'],info['copy'],info['image'],info['imageAlt'],action(info['action']),info.get('emphasis',''))]
    if purpose.get('image'):
        blocks.append(section('',f'<div class="split"><div><h2>{esc(purpose["title"])}</h2>{p(purpose["copy"])}</div>{img(purpose["image"],purpose["imageAlt"])}</div>','wine'))
    else:
        blocks.append(section(purpose['title'],p(purpose['copy']),'coral narrow'))
    if 'causes' in d:
        blocks.append(section(d['causes']['title'],features(d['causes']['items'],['heartpulse','pin','heart','hospital','care'])+
                    '<aside class="notice"><strong>Atenção</strong>'+p(d['notice']['copy'])+'</aside>'))
    blocks.append(section(benefits['title'],p(benefits.get('copy'))+features(benefits['items'],['doctor','phone','care','heartpulse','book','badge'])+action(benefits['action'],'light' if key=='lev' else 'primary'),'wine' if key=='lev' else ''))
    if 'eligibility' in d:
        e=d['eligibility'];blocks.append(section(e['title'],p(e['copy'])+'<p><strong>'+esc(e['emphasis'])+'</strong></p>'+p(e['description'])+action(e['action'],'light'),'coral narrow'))
    blocks.append(section(steps['title'],'<ol class="steps">'+''.join('<li><h3>'+esc(t['title'])+'</h3>'+p(t['copy'])+'</li>' for t in steps['items'])+'</ol>','reading'))
    blocks.append(form_program(d))
    if 'closing' in d:blocks.append(section('',p(d['closing']),'wine center compact'))
    blocks.append(contact_box(d['contact'],d['contactTitle']))
    return ''.join(blocks)

def nucleo():
    d=data('nac')
    body=hero(d['title'],d['image'],d['imageAlt'],copy='Programas de Saúde • NAC',tone='photo')
    body+=section(d['intro']['title'],p(d['intro']['copy']),'reading')
    for key in ['audience','enrollment','benefits']:
        block=d[key]
        body+=section(block['title'],p(block.get('copy'))+listing(block['items'])+p(block.get('after')),'wine reading' if key=='benefits' else 'reading tight')
    for program in d['programs']:
        inner=p(program['intro'])
        for group in program['sections']:
            inner+='<h3>'+esc(group['title'])+'</h3>'+p(group.get('copy'))+(features(group['items'],['heart','care','doctor','hospital']) if group.get('items') else '')+p(group.get('after'))
        inner+=action(program.get('action'))
        body+=section(program['name'],inner,('coral ' if program['tone']=='coral' else '')+'reading',program['id'])
    return body+contact_box(d['contact'],'Fale com o NAC')
