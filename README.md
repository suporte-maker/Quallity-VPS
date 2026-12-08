# Quallity-VPS

Site da Quallity Pró Saúde e Supabase auto-hospedado. Um único `compose.yaml` sobe o portal e o backend de autenticação, dados editoriais e imagens. Os serviços têm ciclos de atualização independentes. Todos os arquivos usados para construir o site acompanham este repositório.

| O que você quer fazer | Onde começar |
| --- | --- |
| Subir a primeira instalação | Passos abaixo |
| Publicar com HTTPS, atualizar só o site ou voltar uma versão | [Operação na VPS](docs/operacao.md) |
| Criar administrador, consultar o PostgreSQL ou gerenciar imagens | [Supabase e painel](docs/supabase.md) |
| Fazer backup e transferir para outra VPS | [Backup e migração](docs/migracao.md) |
| Conferir a composição do ambiente | [Compose principal](compose.yaml) e [serviços do Supabase](infra/supabase/compose.yaml) |

## Primeira instalação

Na VPS Linux, use Git, Python 3.9 ou superior, Docker Engine e o plugin Docker Compose v2.30 ou superior. A máquina precisa de acesso aos registros de imagens. Para clonar o repositório privado, use uma conta ou chave de implantação com acesso de leitura.

```bash
git clone https://github.com/suporte-maker/Quallity-VPS.git
cd Quallity-VPS
python3 scripts/init-env.py --site-url http://localhost:8080
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 350
docker compose ps -a
```

Para produção, use a origem HTTPS definitiva no comando de geração e configure o proxy conforme o [guia de operação](docs/operacao.md). Para um teste local, abra http://localhost:8080 no host Docker. Se o Docker roda na VPS, você pode acessar o mesmo endereço no computador com o túnel `ssh -L 8080:127.0.0.1:8080 usuario@SUA_VPS`. O gerador preenche o `.env` com segredos exclusivos e preserva instalações existentes.

```bash
python3 scripts/create-admin.py seu-email@empresa.com.br --nome "Administração Quallity"
```

Acesse `/gestao/` com a senha informada no terminal. Cadastre o corretor, confira o telefone de WhatsApp e atribua o plantão ao mês vigente para ativar o encaminhamento das cotações. O painel começa com as artes institucionais e sem contas ou plantonistas de outras instalações.

## O que está incluído

| Parte | Implementação | Onde ficam os dados |
| --- | --- | --- |
| Portal Quallity | Páginas, CSS, JavaScript, fontes, imagens, PDFs e painel de gestão. Uma imagem Node serve o site e suas rotas de aplicação. | Conteúdo distribuído em `site/` e na imagem Docker. Edições do painel no Supabase. |
| Supabase | PostgreSQL, Auth, Storage, PostgREST, encaminhamento interno das APIs e uma tarefa de inicialização SQL. | Três volumes Docker guardam o cluster, a configuração do PostgreSQL e os arquivos enviados. |

A interface parte da versão 21 do projeto Quallity Pró Saúde, revisão `352738a8994ba43701fda7af54bce5169e0810e7`. Inclui a home, planos, cotação, programas, áreas de acesso, páginas institucionais, manuais, cancelamento, Design System e gestão. Os recursos institucionais vêm com o site. Os novos banners usam o Supabase Storage. O guia de operação descreve os fluxos que dependem de serviços externos.

## Atualizar só o site

Na pasta da instalação, depois de revisar a nova versão, execute os comandos abaixo. Use a mesma seleção de arquivos Compose do deploy, inclusive o complemento Traefik quando aplicável.

```bash
git pull --ff-only
docker compose build site
docker compose up -d --no-deps --no-build --wait site
```

O Compose recria o serviço web quando a imagem muda. Banco, autenticação e armazenamento continuam no ar. Mudanças de versão que também alterem o esquema SQL ou as APIs devem seguir a seção de atualização coordenada do [guia de operação](docs/operacao.md).

## Conferência

O [workflow de integração](.github/workflows/validar.yaml) foi preparado para subir o Compose em um ambiente descartável, conferir autenticação e leitura de imagem, recriar o site e restaurar a instalação em outro projeto Docker. O histórico de cada execução fica na aba Actions. A publicação na VPS é manual.
