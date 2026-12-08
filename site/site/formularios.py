from componentes import CONTATO, data, esc, field, link, p, section

def formulario(tipo, campos, botao, info=''):
    return (f'<form class="fields" action="/api/formularios/{tipo}" method="post" enctype="multipart/form-data" data-institucional>'
        +info+campos+'<p class="helper">'+link('Consultar o Aviso de Privacidade','/politica-de-privacidade/','text-link')
        +f'</p><button type="submit" class="pill primary">{esc(botao)}</button><p role="status"></p></form>')

def contato_pessoal(obrigatorio=True):
    return (field('nome','Nome completo',required=obrigatorio,autocomplete='name',placeholder='Ex.: Maria da Silva')
        +field('email','E-mail','email',required=obrigatorio,autocomplete='email',placeholder='Ex.: nome@exemplo.com.br')
        +field('telefone','Telefone com DDD','tel',required=obrigatorio,autocomplete='tel',placeholder='Ex.: (61) 99999-0000'))

def mensagem():
    campos=field('perfil','Seu vínculo com a Quallity','select',data('servicos')['contact']['profiles'],placeholder='Selecione seu perfil')
    campos+=('<div data-carteirinha>'+field('carteirinha','Número da carteirinha',required=False,extra=' inputmode="numeric"',placeholder='Informe o número, se aplicável')+'</div>')
    campos+=contato_pessoal()+field('cidade_estado','Cidade e estado',placeholder='Ex.: Brasília, DF')+field('mensagem','Mensagem','textarea',placeholder='Descreva a sua solicitação')
    return formulario('contato',campos,'Enviar mensagem')

def candidatura():
    campos=contato_pessoal()+field('cidade_estado','Cidade e estado',placeholder='Ex.: Brasília, DF')+field('area','Área de interesse',placeholder='Ex.: Atendimento ao beneficiário')
    campos+='<label class="field"><span>Currículo em PDF</span><small class="helper" id="ajuda-curriculo">Escolha um arquivo PDF de até 4 MB.</small><input type="file" name="curriculo" accept="application/pdf,.pdf" aria-describedby="ajuda-curriculo" required></label>'
    return section('Envie seu currículo',formulario('candidatura',campos,'Enviar currículo'),'form-band',level='h1')

def denuncia():
    campos=field('retorno','Deseja receber retorno?','radio',['Não','Sim'],placeholder='Escolha Não para fazer um relato anônimo.',hint_id='ajuda-retorno-institucional')
    campos+='<div data-denuncia-identidade>'+contato_pessoal(False)+field('cidade','Cidade e estado',required=False,placeholder='Ex.: Brasília, DF')+'</div>'
    campos+=field('denuncia','Seu relato','textarea',placeholder='Descreva o ocorrido. Para manter o anonimato, omita detalhes que identifiquem você.')
    return formulario('denuncia',campos,'Enviar relato',p('O canal aceita relatos anônimos. Se desejar retorno, informe um meio de contato.'))

def questionario():
    campos=''
    for i,questao in enumerate(data('questionario-ans'),1):
        if i==2:campos+=p('Nas questões de 2 a 6, 1 é a nota mínima e 5 é a máxima. Se não souber avaliar, selecione NS.')
        campos+=field(questao['id'],f'{i}. '+questao['titulo'],questao['tipo'],questao['opcoes'],questao['obrigatorio'],placeholder='Selecione sua resposta.' if questao['tipo']=='radio' else 'Escreva sua resposta.')
    return section('Questionário de satisfação ANS',formulario('questionario-ans',campos,'Enviar respostas',p('Conte como foi sua experiência com o plano de saúde da Quallity nos últimos doze meses.')),'form-band',level='h1')
