# Instalação e operação na VPS

## Entrada HTTP e HTTPS

A instalação padrão escuta em `127.0.0.1:8080`. Apenas o serviço `site` publica porta. O site recebe as requisições no domínio configurado em `SITE_URL` e encaminha as rotas de Auth e Storage ao gateway privado. O Node acessa o PostgREST e os endpoints administrativos de Auth pela rede do Supabase. O PostgreSQL permanece dentro dessa rede. O domínio, o certificado e o proxy reverso são configurações da VPS.

| Cenário | Configuração |
| --- | --- |
| Teste local ou por túnel SSH | Use a configuração padrão e `http://localhost:8080`. |
| Caddy ou Nginx executado no host | Aponte o proxy HTTPS para `127.0.0.1:8080`. O proxy deve preservar o host e o protocolo original. |
| Traefik executado em Docker | Use o complemento `compose.traefik.yaml` para colocar somente o site na rede do proxy. |
| Porta 8080 ocupada | Ajuste `WEB_PORT` no `.env` e o destino no proxy. Se o endereço visível ao navegador mudar, atualize também `SITE_URL`. |

### VPS com Traefik existente

Identifique a rede externa, o entrypoint HTTPS e o nome do resolvedor de certificados usados pelo Traefik da VPS. O DNS do domínio deve apontar ao servidor. Antes de usar um domínio já ativo, valide em subdomínio de teste para manter o site atual disponível até a troca. As quatro linhas abaixo são exemplos para acrescentar ao `.env`; substitua pelos valores reais.

```dotenv
SITE_HOST=portal.exemplo.com.br
TRAEFIK_NETWORK=proxy
TRAEFIK_ENTRYPOINT=websecure
TRAEFIK_RESOLVER=letsencrypt
```

Use `SITE_URL=https://portal.exemplo.com.br` no mesmo arquivo. A rede externa precisa existir e já estar conectada ao Traefik. Para manter o mesmo conjunto de arquivos nos comandos desta sessão, execute na raiz do projeto:

```bash
export COMPOSE_FILE=compose.yaml:compose.traefik.yaml
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 350
```

Quando o acesso vier exclusivamente do proxy confiável e ele acrescentar o IP real do cliente em `X-Forwarded-For`, configure `TRUST_PROXY=true`. Assim, os limites de tentativas de login e envios de formulários consideram o IP do visitante.

O complemento remove a publicação local da porta 8080. Os testes externos passam pelo domínio HTTPS. Guarde a escolha de arquivos no procedimento de deploy ou adicione `COMPOSE_FILE=compose.yaml:compose.traefik.yaml` ao `.env` da instalação Linux. Caso o proxy seja outro Caddy em um contêiner, conecte somente o site à rede externa compartilhada e use `site:8080` como destino, com nome único nessa rede.

## Verificação inicial

- Abra `/`, `/simule-seu-plano/`, `/manuais/`, `/cancelamento/` e `/design-system/fundamentos/` no navegador. Confira um PDF, a primeira dobra no celular e os controles do banner.
- Abra `/gestao/` e faça login com o administrador criado. Cadastre o plantonista e atribua o mês. Confira no botão de cotação o telefone que receberá o contato.
- Envie uma arte pelo editor de banners e confira a exibição pública. Valide `/healthz` para o processo web e `/api/portal` para a integração com o banco.
- Os formulários institucionais que encaminham solicitações ao canal externo herdado e os links de WhatsApp dependem desses serviços. Combine uma submissão identificada de teste com a equipe responsável antes de liberar os formulários em produção.

```bash
docker compose ps -a
docker compose logs --tail 80 site
docker compose logs --tail 80 db auth rest storage storage-init gateway
```

A tarefa `storage-init` deve concluir com código 0 e os serviços permanentes devem ficar saudáveis. O domínio usa os cookies de gestão associados à origem; use o endereço configurado em `SITE_URL` para acessar o painel.

## Atualização, versão e retorno do site

Antes da atualização, registre o commit e preserve a imagem atualmente em uso com uma tag local. Esse procedimento cobre mudanças de interface e de código compatíveis com o banco em uso.

```bash
git rev-parse HEAD
anterior=$(git rev-parse --short HEAD)
imagem=$(docker inspect --format '{{.Image}}' "$(docker compose ps -q site)")
docker image tag "$imagem" "quallity-site:retorno-$anterior"
git pull --ff-only
docker compose build site
docker compose up -d --no-deps --no-build --wait site
```

Para retornar ao site anterior na mesma sessão, use a tag registrada. Se voltar a ela em outra sessão, substitua `$anterior` pela revisão que foi anotada. Preserve essa escolha em `SITE_IMAGE` no `.env` se os próximos comandos de operação precisarem continuar usando a versão anterior.

```bash
SITE_IMAGE="quallity-site:retorno-$anterior" docker compose up -d --no-deps --no-build --wait site
```

Para levar a imagem web já construída a um host compatível, use `docker image save -o quallity-site.tar NOME:TAG` na origem e `docker image load -i quallity-site.tar` no destino. Ajuste `SITE_IMAGE` para a tag carregada. A imagem leva o site e seus arquivos institucionais. O backup do Supabase leva o conteúdo do painel e os uploads.

## Atualização coordenada do backend

1. Leia as mudanças nas tags e nos scripts de `infra/supabase/` e confirme a compatibilidade do site com o esquema. Para mudança de versão principal do PostgreSQL, siga o procedimento de upgrade da versão e ensaie em uma cópia do banco.
2. Registre a revisão atual e faça a cópia descrita em [Backup e migração](migracao.md). Valide a restauração em um projeto separado antes de atualizar o ambiente principal.
3. No ambiente de ensaio, faça checkout da versão desejada e baixe as imagens dos componentes alterados. Por exemplo, para Auth, use `docker compose pull auth` e `docker compose up -d --no-deps --wait auth`.
4. Para reaplicar o SQL editorial e as políticas após as migrações de Auth/Storage, execute `docker compose run --rm --no-deps storage-init` com o banco e esses serviços saudáveis. O SQL inicial preserva os banners já cadastrados.
5. Valide login, leitura do painel, consulta pública, upload e recuperação da imagem. Reproduza o procedimento aprovado na VPS. Se um serviço mudou o formato dos dados, use a estratégia de restauração já testada para voltar à versão anterior.

Consulte as referências de [Docker Compose em produção](https://docs.docker.com/compose/how-tos/production/), [inclusão de arquivos Compose](https://docs.docker.com/reference/compose-file/include/) e [Supabase auto-hospedado com Docker](https://supabase.com/docs/guides/self-hosting/docker).
