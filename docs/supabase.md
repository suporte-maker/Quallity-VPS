# Autenticação, dados do portal e imagens

O PostgreSQL guarda usuários, sessões, configurações do portal e metadados dos objetos. O serviço Storage grava os bytes das imagens em um segundo volume. As artes distribuídas com o site já vêm na imagem Docker do site. Os próximos uploads do painel vão para o bucket público `site-images`.

| Serviço | Função | Persistência |
| --- | --- | --- |
| `db` | PostgreSQL 17 com os esquemas Auth e Storage | `db-data` para o cluster e `db-config` para a configuração da imagem |
| `auth` | GoTrue para senha, convites, sessões e perfis | PostgreSQL |
| `rest` | PostgREST para leitura e edição das configurações pelo servidor do site | PostgreSQL |
| `storage` | API de upload e entrega de objetos | Metadados no banco e conteúdo em `storage-data` |
| `storage-init` | Aplica o bucket, as políticas e a configuração do portal após as migrações dos serviços | Encerra com código zero após o SQL |
| `gateway` | Encaminha as rotas de Auth e Storage na rede Docker | Configuração versionada |

## Criar o primeiro acesso

Depois que `docker compose up -d --build` concluir, execute na raiz do repositório e informe a senha quando o terminal solicitar.

```bash
python3 scripts/create-admin.py administrador@empresa.com.br --nome "Administração Quallity"
```

O administrador acessa `/gestao/` com esse e-mail e senha. A API de administração do Auth cria a conta confirmada. Se o endereço já existe, o comando preserva a conta existente e devolve a mensagem do Auth. O código do site usa os atributos `app_metadata.site_admin` e `app_metadata.site_editor` para identificar administradores e editores. O cadastro público fica desabilitado. Nas instalações que utilizam envio de e-mail pelo Auth, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, `SMTP_USER` e `SMTP_PASS` no ambiente.

## Inspecionar o banco e os arquivos

Abra o cliente SQL pelo próprio serviço. Para sair do cliente, digite `\q`.

```bash
docker compose exec db psql -U postgres -d postgres
```

```sql
SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets WHERE id = 'site-images';

SELECT count(*) AS usuarios FROM auth.users;
SELECT count(*) AS imagens FROM storage.objects WHERE bucket_id = 'site-images';
```

Use o painel ou a API Storage para alterar os arquivos. Alterar só uma linha de `storage.objects` ou copiar um arquivo diretamente para o volume pode deixar conteúdo e metadados divergentes. O bucket aceita JPEG, PNG, WebP e AVIF de até 10 MiB. O editor de banners do portal pode aplicar limites adicionais e converter a imagem para WebP. O endereço de leitura de uma imagem publicada tem o formato `/storage/v1/object/public/site-images/NOME_DO_ARQUIVO`.

O serviço `db` não publica porta no host. Administre-o no terminal da VPS ou via SSH. Para verificar a inicialização e sua saída SQL, use os comandos abaixo.

```bash
docker compose ps -a
docker compose logs --tail=60 auth storage storage-init
```

## Atualizar a configuração e mover a instalação

O arquivo `infra/supabase/db-init.sql` configura papéis quando o volume de banco é criado. Os arquivos `10-storage.sql` e `20-site.sql` podem ser reaplicados após alteração. A execução agrupa os dois em uma transação. O registro inicial do portal é inserido somente se ainda não existir.

```bash
docker compose run --rm storage-init
```

O gerador local cria a senha do PostgreSQL, o segredo de assinatura HS256 e duas chaves de API com papéis diferentes. Os tokens de API gerados têm validade de dez anos e o token de uma sessão tem validade de uma hora. O servidor do site e as ferramentas de administração usam a chave privilegiada. Guarde o `.env` com acesso restrito. Alterar a senha apenas no arquivo de ambiente de um cluster existente interrompe as conexões dos serviços porque os papéis já possuem senhas gravadas.

Para mover de máquina, preserve o `.env`, os três volumes e a revisão do código. No primeiro boot do destino, mantenha as mesmas versões das imagens. Se o domínio mudou, ajuste a origem `SITE_URL` antes de subir os serviços e emita novos convites para os links pendentes que apontavam para o domínio anterior.

## Referências de versão

As versões do PostgreSQL, GoTrue, PostgREST e Storage foram selecionadas a partir do Compose oficial consultado em 8 de dezembro de 2026. O subconjunto utilizado neste projeto está declarado em `infra/supabase/compose.yaml`. O gateway usa a mesma família de imagem Caddy adotada no projeto original Quallity.

- [Configuração de referência do Supabase](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml)
- [Auto-hospedagem com Docker](https://supabase.com/docs/guides/self-hosting/docker)
- [Buckets e restrições de upload](https://supabase.com/docs/guides/storage/buckets/creating-buckets)
- [Políticas de acesso do Storage](https://supabase.com/docs/guides/storage/security/access-control)
