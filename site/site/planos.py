from componentes import *
from itertools import chain

def plan_page(key):
    d=data('planos'); plan=d[key]; h=plan['hero']; odonto=key=='odontologico'
    href=COTAR+('?perfil=pj' if key=='empresarial' else '?perfil=pf')
    body=hero(h.get('titulo') or (h['destaque']+' '+h['complemento']),h['foto'],h['alt'],buttons=cta(h['acao'],href),tone='dental' if odonto else 'photo')
    b=plan['beneficios'];icons=['doctor','heartpulse','tele','coins','badge','percent','hospital','care'] if not odonto else ['dental','shield','form','heartpulse','coins','heart']
    body+=section(b['titulo'],features(list(chain(*b['colunas'])),icons)+(cta('Quero cotar',href) if not odonto else ''),'center benefit-band')
    if odonto:
        ad=plan['aparelho'];body+=hero_offer(ad,href)
        coverage=plan['coberturas'];body+=section(coverage['titulo'],features(list(chain(*coverage['colunas'])),['heartpulse','xray','doctor','dental','surgery','child','gum','prosthesis'])+cta('Quero cotar',href),'center benefit-band','coberturas')
        body+='<div class="actions dental-options">'+cta('Cotação por adesão',COTAR+'?perfil=pf&plano=odontologico','outline').replace('<a ','<a id="adesao" ')+cta('Cotação empresarial',COTAR+'?perfil=pj&plano=odontologico','outline').replace('<a ','<a id="empresarial" ')+'</div>'
    else:
        cards=''
        for c in d['cards']:
            cards+=(f'<article class="product-card" id="{c["id"]}">{img(c["foto"],c["alt"])}<div><h3>{esc(c["titulo"])}</h3>'
                    +p(c['descricao'])+'<p><strong>Cobertura</strong><br>'+esc(c['cobertura'])+'</p>'+cta('Cotar plano',href+'&plano='+c['id'],'light')+'</div></article>')
        body+=section('Conheça nossos planos','<div class="product-grid">'+cards+'</div>','wide '+key)
        ad=plan['ofertaOdonto'].copy()
        if key=='adesao':ad['texto']+=' R$ 22,90.'
        body+=hero_offer(ad,href+'&plano=odontologico')
    f=plan['fechamento'];return body+split(f['titulo'],'',f['foto'],f['alt'],cta('Quero cotar',href))

def hero_offer(d,href):
    copy='<h2>'+esc(d['titulo'])+'</h2>'+p(d.get('texto'))+cta('Quero cotar',href,'light')
    return faixa(d['foto'],d['alt'],copy,'band offer','offer-art','offer-copy')

def quote_form(pj):
    profile='pj' if pj else 'pf';title='Pessoa jurídica' if pj else 'Pessoa física'
    fields=(field('CNPJ','CNPJ',extra=' autocapitalize="characters" spellcheck="false"', placeholder='Ex.: 12.ABC.345/01DE-35')+field('Empresa','Nome da empresa',autocomplete='organization', placeholder='Digite a razão social da empresa') if pj else field('Nome','Nome completo',autocomplete='name', placeholder='Ex.: Maria da Silva'))
    fields+=field('E-mail','E-mail','email',autocomplete='email', placeholder='Ex.: nome@exemplo.com.br')+field('Telefone','Telefone com DDD','tel',autocomplete='tel', placeholder='Ex.: (61) 99999-0000')
    if pj:fields+=field('Plano atual','Já possui plano de saúde?','select',['Sim','Não'], placeholder='Informe se já possui um plano')+field('Vidas','Número de colaboradores','number',extra=' min="1" max="1000000"', placeholder='Ex.: 12')
    else:fields+=field('Idade','Idade','number',extra=' min="0" max="125"', placeholder='Ex.: 35')
    fields+=field('Modalidade','Plano de interesse','select',['Ambulatorial','Completo','Odontológico','Quero orientação'], placeholder='Selecione o plano de interesse')
    return f'<form class="fields quote" hidden id="{profile}" data-profile="{profile}"><h3 tabindex="-1">{title}</h3>{fields}<p class="helper">Confira seus dados e continue no WhatsApp para enviar o pedido à equipe comercial.</p><button class="pill primary" type="submit">Continuar no WhatsApp</button></form>'

def cotacao():
    d=data('planos')['simule'];h=d['hero'];o=d['oferta']
    cards = '<div class="profile-cards" role="group" aria-label="Perfil da cotação">'
    for key, label, detail, symbol in [('pf','Pessoa Física','Para mim ou minha família','doctor'),('pj','Pessoa Jurídica','Para minha empresa','hospital')]:
        cards += f'<button class="profile-card" type="button" data-escolha="{key}" aria-controls="{key}" aria-pressed="false">{icon(symbol)}<span><strong>{label}</strong><small>{detail}</small></span></button>'
    cards += '</div>'
    return (section('Para quem é o plano?', '<p class="quote-intro">Selecione o perfil para começar sua cotação.</p>'+cards+quote_form(False)+quote_form(True)+'<p class="quote-status" role="status"></p><noscript>'+link('Falar com a central de atendimento',CONTATO)+'</noscript>', 'form-band quote-step','cotacao','h1')
      +hero(h['titulo'],h['foto'],h['alt'],copy=h['texto'],tone='panored').replace('<h1>','<h2>').replace('</h1>','</h2>')
      +section(d['chamada'],'','center compact')
      +hero_offer({**o,'titulo':'Consulte o valor do seu plano','texto':o['texto']+' Solicite ao corretor as condições para seu perfil.'},'#cotacao'))
