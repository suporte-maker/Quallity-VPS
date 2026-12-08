from componentes import *
from formularios import mensagem, denuncia
D=data('servicos')

def faq():
    f=D['faq']; out=''
    for i,q in enumerate(f['items']):
        url=REGISTRO if i==5 else q['url']
        out+=fold(q['question'],p(q['answer'])+link('Acessar o canal' if i==5 else 'Consultar informações',url,'text-link'),i==f['expandedIndex'])
    return section(f['title'],out,'accordions','duvidas','h1')

def publicacoes():
    d=D['publications'];lists=data('publicacoes')
    body=hero(d['hero'],'publicacoes-banner.webp','Homem de óculos em fundo vermelho',tone='panored')
    rows=''
    for i,g in enumerate(d['groups']):
        items=g['items'] if 'items' in g else lists[g['data'].split('#')[1]]
        rows+=fold(g['name'],accordion_links(items),i==0)
    return body+section('Publicações',rows,'accordions')

def contatos():
    d=D['contact'];ou=d['ouvidoria'];sac=d['sac']
    fields=field('Perfil','Perfil do cliente','select',d['profiles'], placeholder='Selecione seu vínculo com a Quallity')+field('Nome','Nome completo',autocomplete='name', placeholder='Ex.: Maria da Silva')+field('E-mail','E-mail','email',autocomplete='email', placeholder='Ex.: nome@exemplo.com.br')+field('Telefone','Telefone com DDD','tel',autocomplete='tel', placeholder='Ex.: (61) 99999-0000')+field('Cidade/Estado','Cidade e estado', placeholder='Ex.: Brasília, DF')+field('Mensagem','Mensagem','textarea', placeholder='Descreva como podemos ajudar')
    form=f'<form class="fields" data-contact>{fields}<p class="helper">Você poderá revisar e enviar a mensagem no WhatsApp de atendimento.</p><button class="pill primary">Continuar no WhatsApp</button></form>'
    return (section(d['title'],form+link('Enviar pelo formulário institucional','#institucional','text-link'),'form-band','','h1')
     +section('Formulário institucional',mensagem(),'form-band pale','institucional')
     +section('Você também pode entrar em contato',f'<div class="contact-card"><h3>{sac["name"]}</h3>'+link(sac['number'],sac['href'])+f'<h3 id="ouvidoria">{ou["name"]}</h3>'+p(ou['hours'])+link(ou['number'],ou['href'])+'<br>'+link(ou['email'],'mailto:'+ou['email'])+'</div>','form-band tight'))

def carreiras():
    d=D['careers']
    return (hero(d['hero'],'trabalhe-banner.webp','Profissional sorrindo com óculos',tone='panored')
       +section(d['storiesTitle'],img(d['storyPoster'],'Ponte Juscelino Kubitschek em Brasília','stories-photo')+cta('Conheça a história da Quallity','/nossa-historia/','outline'),'center')
       +section(d['jobsTitle'],p('Consulte as oportunidades publicadas pela Quallity e envie seu currículo pelo canal de recrutamento.')
            +'<form class="fields job-search" action="https://www.linkedin.com/jobs/search/" method="get"><label class="field"><span>Pesquisar vagas no LinkedIn</span><input name="keywords" placeholder="Ex.: assistente de atendimento" value="Quallity Pró Saúde" required></label><input type="hidden" name="location" value="Distrito Federal, Brasil"><button type="submit" class="pill primary">Pesquisar vagas</button></form>'+'<div class="actions">'+cta('Consultar vagas no LinkedIn',d['officialCompany']+'/jobs/')+cta('Enviar currículo','/trabalhe-conosco/candidatura/','outline')+'</div>'
            ,'center pale compact','vagas'))

def compliance():
    d=data('compliance')['compliance'];out=hero(d['hero'],d['asset'],'Colaboradora da Quallity usando computador',tone='photo')
    for i,b in enumerate(d['secoes']):
        body=''.join(p(x) for x in b['paragrafos'])
        if b.get('itens'):body+=listing(b['itens'])
        body+=p(b.get('rodape'))+''.join(p(x) for x in b.get('apos',[]))
        if i==2:
            docs=[{'title':r['nome'] if r['url'] else 'Solicitar '+r['nome'],'url':r['url'] or 'mailto:compliance@quallityprosaude.com.br?subject='+r['nome'].replace(' ','%20')} for r in d['documentos']]
            body+=accordion_links(docs)
        out+=section(b['titulo'],body,'reading tight')
    return out+section('Registre sua manifestação','<div class="actions">'+cta('Registrar no site',REGISTRO,'light')+cta('Enviar por e-mail','mailto:centraldedenuncia@quallityprosaude.com.br','outline')+'</div>'+p('Para orientações sobre o acesso ao EPA, fale com o Comitê de Ética e Compliance.')+link('compliance@quallityprosaude.com.br','mailto:compliance@quallityprosaude.com.br'),'wine center')

def registro(receipt=False):
    gr=data('compliance')['registro']['grupos']
    fallback='<div class="official-intake">'+denuncia()+'</div>'
    if receipt:
        return section('Acompanhamento do registro','<div data-no-receipt>'+p('A confirmação é exibida quando o serviço recebe o relato.')+cta('Ir para o canal de denúncia',REGISTRO)+'</div>'+success_dialog(),'form-band','','h1')
    group=lambda i:field('g'+str(i),gr[i]['titulo'],'radio',gr[i]['opcoes'], placeholder=['Escolha como deseja registrar seu relato.', 'Selecione onde o fato ocorreu.'][i])
    fields=group(0)+'<div id="identidade" hidden>'+field('nome','Nome',required=False, placeholder='Ex.: Maria da Silva')+field('email','E-mail','email',required=False, placeholder='Ex.: nome@exemplo.com.br')+'</div>'+group(1)+ '<div id="outrolocal" hidden>'+field('local','Qual local?',required=False, placeholder='Informe o nome do local')+'</div>'+field('periodo',gr[2]['titulo'], placeholder='Ex.: segunda quinzena de março de 2026')+field('descricao',gr[3]['titulo'],'textarea', placeholder='Descreva o que aconteceu')+p(gr[3]['ajuda'])+'<label class="upload"><strong>Possui evidências?</strong><span id="ajuda-evidencia">Arraste ou selecione até 3 arquivos PDF, JPEG ou PNG. Limite total de 4 MB.</span><input type="file" aria-describedby="ajuda-evidencia" name="evidencia" accept=".pdf,.png,.jpg,.jpeg" multiple></label><ul data-files></ul>'+field('categoria',gr[5]['titulo'],'select',gr[5]['opcoes'],False, placeholder='Selecione uma categoria, se souber')+'<div id="outracategoria" hidden>'+field('outra_categoria','Qual categoria?',required=False, placeholder='Descreva a categoria do relato')+'</div><div id="retorno" hidden>'+field('retorno',gr[6]['titulo'],'radio',['Sim','Não'],False, placeholder='Escolha se deseja receber uma resposta.')+'</div><small class="helper" id="ajuda-declaracao">Leia a declaração e marque a caixa para confirmá-la.</small><label class="pick"><input type="checkbox" aria-describedby="ajuda-declaracao" name="declaracao" required>'+esc(gr[7]['texto'])+'</label>'
    return section('Formulário de registro',fallback+'<form id="canal" class="fields" hidden enctype="multipart/form-data" method="post" action="/api/registro">'+fields+'<button class="pill primary" type="submit">Enviar registro</button><p role="status"></p></form>','form-band','','h1')
def success_dialog():
    d=data('compliance')['confirmacao']
    return '<dialog class="sent" id="recebido"><form method="dialog"><button class="dismiss" aria-label="Fechar">×</button></form>'+icon('badge')+'<h2>'+esc(d['titulo'])+'</h2>'+''.join(p(s) for s in d['paragrafos'])+'<p data-number></p>'+cta('Voltar ao Compliance',COMPLIANCE,'light')+'</dialog>'
