# Site da Quallity Pró Saúde

A imagem inclui as páginas, fontes, fotografias, documentos, JavaScript e CSS da versão 21 do portal Quallity Pró Saúde, publicada em 8 de dezembro de 2026. Essa versão do projeto Sites corresponde ao commit `352738a8994ba43701fda7af54bce5169e0810e7`. O repositório original `suporte-maker/Quallity_Pro_Saude` estava no commit `6a7ea588b1675b11802932d64e5410e9022ed6a1`. A versão publicada já incluía as rotas de manuais e cancelamento e os ajustes de responsividade dos banners.

## Editar o site

- `site/modelos/`, `site/dados/` e os geradores Python em `site/` mantêm o conteúdo das páginas institucionais. Para reconstruí-las, entre no diretório deste README e execute `python3.12 site/gerar.py` e `python3.12 site/verificar.py`. Ambos usam a biblioteca padrão.
- `dist/` contém a versão servida. Os estilos e scripts de navegação ficam nesse diretório. `dist/gestao/` contém os arquivos do painel.
- `dist/assets/` contém fotografias, fontes e PDFs locais. As artes institucionais versionadas acompanham cada imagem Docker. Banners enviados pelo painel persistem no bucket público `site-images`; o PostgreSQL guarda ordem, título, descrição, botões e referência ao objeto.
- `backend/` contém o servidor Node, o adaptador do painel e o receptor dos formulários. O runtime não instala pacotes npm. A imagem de base está fixada por digest.
- A verificação do portal examina as 43 páginas HTML indexadas, fragmentos, destinos de navegação, formulários, ícones e variantes responsivas. As páginas estáticas abrem mesmo durante a manutenção dos serviços de dados. No navegador, o carrossel aplica a configuração editorial retornada por `GET /api/portal`.

## Painel e contatos

O administrador inicial é criado pelo procedimento do README da raiz. Entre em `/gestao/`, cadastre o corretor e programe o mês corrente. A cotação PF ou PJ monta a conversa de WhatsApp com o telefone e o tratamento do plantonista. Até o primeiro plantão, a tela preserva os dados preenchidos e informa a indisponibilidade. O responsável continua atendendo nos meses seguintes até entrar uma nova escala.

A área Usuários permite ao administrador gerar e renovar convites individuais, alterar o perfil e desativar acessos. Compartilhe o link individual com o destinatário indicado. O convite usa o token de uso único do Supabase Auth e expira conforme a configuração do Auth. O editor pode administrar escala, corretores e banners. A sessão do painel usa cookie HttpOnly com a duração do token de acesso, configurada inicialmente em uma hora. Sob HTTPS, o cookie também usa Secure.

O servidor encaminha as APIs públicas de Auth e Storage por `/auth/v1/` e `/storage/v1/`. As chamadas de gestão validam a sessão no Auth e consultam o PostgREST dentro da rede do Compose. A chave administrativa existe exclusivamente no processo do servidor. A imagem atende em `8080` e expõe `/healthz` para verificação HTTP da aplicação.

## Integrações institucionais

Os formulários de contato, candidatura, denúncia institucional e questionário ANS enviam os dados ao receptor institucional preexistente da Quallity, do lado do servidor. A interface só confirma o recebimento após a resposta do receptor. O cadastro dos programas +Lev e +Gestar usa os formulários externos existentes. O guia da rede credenciada e os portais assistenciais conservam os destinos da versão publicada. Essas integrações requerem conectividade com os respectivos serviços. O canal adicional com anexos e protocolo mantém o estado da versão 21 e oferece o canal institucional disponível na página de compliance.

O código estático e os documentos públicos acompanham o repositório. Contas, sessões, contatos de plantão e imagens administrativas de ambientes anteriores devem ser tratados como dados operacionais. Em uma migração entre instalações deste Compose, use o procedimento de backup e restauração da raiz para transportá-los com seus vínculos.

## Integridade de edição

As atualizações do painel comparam a revisão lida com a gravada no banco. Em conflito, o editor recebe uma mensagem e a interface recarrega os dados. Cada upload recebe uma chave única. Se ocorrer perda de conexão durante a confirmação da gravação, a imagem é preservada, pois o banco pode já ter confirmado a alteração. Uma limpeza posterior de arquivos deve comparar as URLs presentes em `public.portal_config.banners` com os objetos do bucket, em janela sem alterações de banners.
