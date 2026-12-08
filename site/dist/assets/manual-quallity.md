# Quallity Pró Saúde — Manual da marca para interfaces digitais

Versão 1.1. Guia de implementação deste site, baseado na Home do protótipo Adobe XD e nos arquivos de identidade fornecidos pela Quallity.

## Fundamentos

A assinatura institucional é “Quallity Pró Saúde”. Preserve a grafia com dois L e o acento em Pró. O slogan é “A saúde ao alcance de todos”. Escreva em português do Brasil, com ações como “Quero cotar”, “Sou beneficiário” e “Confira a rede completa”.

## Ativos da marca

Use a versão principal colorida em fundo branco. Em superfícies escuras, prefira a versão negativa com traço rosa. Use a assinatura branca ou preta em uma cor. Reserve o Q isolado ao favicon e a espaços compactos. A marca conjunta Quallity–Mantevida destina-se às assinaturas em parceria. Preserve proporções e transparência. A matriz em PDF e as versões em PNG estão disponíveis no capítulo Ativos da marca.

## Cores

| Papel | Valor |
| --- | --- |
| Vermelho do logotipo | #BA202F |
| Traço rosa do logotipo | #EE7176 |
| Vermelho dos CTAs na Home | #FF0016 |
| Vermelho do cartão Empresarial no protótipo | #BB1F2D |
| Coral do cartão Adesão no protótipo | #FC7174 |
| Fundo claro / seção suave | #FFFFFF / #F7F7F7 |
| Texto principal | #080808 |
| Superfície / painel do manual escuro | #191315 / #251B1E |
| Destaque do manual escuro | #FF8997 |

Na documentação, os estados de informação, sucesso, atenção e erro têm rótulos visíveis. Todo exemplo deve fazer sentido sem depender da identificação da cor.

## Tipografia

A implementação usa Lato 400 e 700 com fallback Arial e sans-serif. O logotipo é um arquivo de marca. O título principal da Home usa caixa alta, peso regular e aproximadamente 50 px na prancha de 1440 px. Títulos de seção usam aproximadamente 36 px. O texto corrido usa 16 a 20 px conforme o componente. Use negrito em rótulos de ação e destaques curtos.

## Botões e formulários

Os CTAs da Home têm formato de cápsula. A variante de ação usa vermelho vivo e texto branco. A variante de contraste usa fundo branco. A variante de contorno usa borda de 1 px. Botões e controles têm área de acionamento de pelo menos 48 × 48 px no desktop e no celular. Mantenha foco visível, ordem de teclado previsível e texto específico para o destino. Campos têm rótulo, instrução de formato quando necessária e erro associado ao campo. Use dados fictícios nos exemplos do manual.

Todo campo de digitação exige um rótulo visível e um placeholder com exemplo fictício ou instrução de formato. A regra vale inclusive para campos opcionais, condicionais e buscas. O exemplo desaparece quando a pessoa digita e nunca é enviado como resposta.

Seletores sem resposta inicial devem abrir com uma opção de valor vazio, como “Selecione uma unidade”. Filtros com um valor inicial recebem instrução visível associada. Para datas, horários, cores, arquivos, caixas de seleção e avaliações, mantenha a orientação junto ao controle e associe-a com aria-describedby. Em escalas, identifique os extremos e aguarde a escolha da pessoa. Botões de ação e campos ocultos de integração não recebem instrução de preenchimento.

Os campos numéricos distinguem zero, ausência e formato inválido. O exemplo usa vírgula decimal, calcula o total em centavos e preserva a edição se o carregamento falhar. Associe a instrução e o erro ao campo e identifique o carregamento com aria-busy.

## Biblioteca e widgets

Use ícones lineares de espessura consistente. Identifique ações de ícone por nome acessível. Benefícios usam cartão cinza-claro e ícone vermelho. Programas usam cartão vermelho e assinatura branca. Para modais use título, fechamento por teclado e botão de fechar. Carrosséis têm controles anterior/próximo e alternativa textual para as imagens.

### Alertas e som

Use informação para comunicar uma novidade, sucesso para confirmar uma ação, atenção para orientar a revisão e erro para explicar uma falha com possibilidade de recuperação. Cada aviso tem ícone, rótulo, mensagem e fechamento. O leitor de tela anuncia erros com urgência e os demais estados de forma discreta. Os avisos ficam no canto superior direito e o som é habilitado por padrão. Quando o navegador exige interação para reproduzir áudio, o aviso aparece imediatamente e o som pendente pode tocar no próximo gesto. Informação toca duas notas leves, sucesso uma sequência ascendente, atenção dois pulsos iguais e erro duas notas descendentes. A barra inferior indica o tempo restante. Informação e sucesso duram 8 segundos, atenção 12 e erro 16. A contagem pausa enquanto o aviso recebe foco, enquanto o ponteiro está sobre ele ou quando a aba está oculta. Ao esgotar o tempo ou fechar, o aviso desliza à direita. Com movimento reduzido, ele fecha sem deslizar. Os quatro arquivos WAV estão em /assets/alertas/.

## Background e espaçamento

As fotos e as assinaturas têm versões WebP em larguras diferentes. O navegador escolhe a imagem pela área que ela ocupa e pela densidade da tela. Preserve o enquadramento da matriz e a transparência das marcas nas exportações.

Os fundos usam cores sólidas, gradientes e grafismos. Fotografias têm área e proporção próprias. A abertura da LP usa uma composição panorâmica de 3:1 em telas largas, com continuidade da folhagem na lateral e a imagem principal integral em object-fit: contain. Quando a área disponível mede até 52 rem (832 px com a fonte padrão), a foto recupera a proporção nativa e o texto passa para baixo. As seções abaixo alternam branco e cinza claro. Use fundo preto para rede credenciada e rodapé, e vermelho para os indicadores institucionais. A escala base do manual é 4, 8, 12, 16, 24, 32, 48 e 64 px. Os tokens compartilhados definem 24 px entre cartões no desktop e 16 px no celular, 24 px de recuo padrão nos painéis e 32 px entre grupos do manual. Nas páginas públicas, alinhe cabeçalho, seções e rodapé a uma largura de conteúdo de até 69 rem (1104 px). As margens laterais variam de 1 a 3 rem, com espaço adicional para os atalhos fixos quando necessário. O cabeçalho permanece visível ao rolar a página. Nas seções principais da Home, aplique recuo vertical de 64 px no desktop e 48 px até 700 px. Cartões amplos da Home usam raio de cerca de 30 px.

## Conteúdo, visualizações e e-mails

Estados vazios explicam o que está ausente e a próxima ação pertinente. Gráficos incluem unidade, período e acesso aos valores. Os dados operacionais dos exemplos são fictícios. No site institucional, o comparativo reproduz os números do protótipo. Confirme percentuais, períodos e indicadores com a área responsável antes da divulgação pública. Nos e-mails, mantenha um título claro, um único assunto e uma chamada principal.

## Aplicação

A Home fica em /. O manual fica em /design-system/fundamentos/. Os capítulos são acessíveis por fragmentos, por exemplo #cores e #formularios. O portal mantém os quatro atalhos fixos à direita em telas largas e em uma barra inferior em telas compactas e apresenta o índice do manual em um painel. O controle Claro/Escuro altera o tema do manual. A preferência pode ser lembrada quando o visitante permite o armazenamento de preferências.

## Referências utilizadas

- Home do protótipo: https://xd.adobe.com/view/68fe9fef-54b8-4f9f-aa33-ba502b1d1f7a-3dad/
- Estrutura do Design System: https://test.jobforged.com/design-system/fundamentos
- Arquivos de marca: Logos Quallity.zip, fornecido pela Quallity.

- Enquadramento panorâmico da abertura: https://job.hitori.agency/

## Componentes do portal

As rotas compartilham a escala de espaçamento, botões, foco, tipografia, banners, seções, cartões, listas, campos com rótulo e painéis expansíveis. A fonte dos componentes fica em site/componentes.py. O capítulo Aplicação reúne as 19 telas do portal e as páginas de recuperação 401, 403, 404, 500 e 503. Em telas estreitas, a imagem de abertura e o texto usam espaços próprios. Links e botões respondem em 180 ms, painéis em 280 ms e os banners se alternam em 400 ms. Com movimento reduzido, a troca é imediata.

O catálogo de ícones é gerado a partir dos símbolos usados pelo portal e pelo Design System.
