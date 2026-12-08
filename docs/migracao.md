# Backup e migração entre servidores

O procedimento leva o site, as contas do Supabase Auth, as tabelas da aplicação, os registros dos arquivos e as imagens enviadas ao Supabase Storage para outra instalação Linux de Docker. O site e os arquivos estáticos vêm do commit do GitHub. Os dados de operação vêm da cópia criptografada. A cópia funciona com o backend de arquivos local configurado neste projeto.

| Componente | Origem da recuperação |
| --- | --- |
| Código, imagens que fazem parte do site, Compose e migrações | Commit indicado em `manifest.json` |
| PostgreSQL completo, incluindo usuários, senhas de login em formato de hash, sessões, políticas e metadados de objetos | Volume `db-data` |
| Configuração persistente da imagem de PostgreSQL | Volume `db-config` |
| Conteúdo binário das imagens e atributos estendidos dos arquivos | Volume `storage-data` |
| URLs, chaves da API, segredo JWT e credenciais da instalação | Arquivo `.env`, criptografado em `env.age` |
| Domínio, DNS, proxy HTTPS do host e eventuais contas externas de e-mail | Configuração da VPS e dos respectivos provedores, a ser reproduzida no destino |

## 1. Preparar o ambiente

Use Python 3.9 ou superior, Git, Docker Engine com o plugin Compose indicado no README e `age`. O operador deve ter acesso ao daemon Docker. A restauração física requer a mesma arquitetura e o mesmo ID da imagem do PostgreSQL. Atualize versões somente depois de validar a migração. Para mudança entre arquiteturas, planeje exportação lógica de esquemas, dados e permissões do PostgreSQL e cópia dos objetos em uma janela comum.

No computador de quem guardará a chave privada, execute uma vez. Guarde a identidade em um cofre seguro e leve apenas `destinatarios.txt` à VPS de origem.

```bash
umask 077
age-keygen -o quallity.agekey
age-keygen -y quallity.agekey > destinatarios.txt
```

Registre o endereço público, o destino atual no proxy, o número de contas e de imagens e o endereço de uma imagem de teste. Use um arquivo já existente e anote também seu SHA-256. Execute as consultas no projeto implantado.

```bash
git rev-parse HEAD
docker compose exec -T db psql -U supabase_admin -d postgres -c \
  "SELECT (SELECT count(*) FROM auth.users) AS contas, (SELECT count(*) FROM storage.objects) AS objetos;"
```

Compare o commit com o que foi usado no último build do site. O script registra o commit do checkout e exige que ele esteja limpo. Reserve espaço para a cópia na origem e para os dados descompactados no Docker do destino. Coordene uma janela de indisponibilidade com a equipe e suspenda atualizações e automações de deploy durante a operação.

## 2. Criar a cópia

Use o mesmo diretório e o mesmo contexto Docker utilizados no deploy. O último componente do caminho será criado pelo script e precisa estar disponível.

```bash
python3 scripts/transfer.py backup /srv/backups/quallity-ensaio \
  --recipients /etc/quallity/destinatarios.txt
```

O script confere os volumes montados, para os serviços ativos e verifica se o PostgreSQL concluiu o desligamento. Um contêiner temporário Debian, identificado pelo digest no script, executa o GNU tar para preservar proprietários numéricos, permissões e atributos estendidos. A imagem é verificada ou baixada antes da parada. O conteúdo segue diretamente para o `age`. O manifesto registra o commit, a imagem PostgreSQL, a arquitetura e os checksums SHA-256. A cópia fica disponível com o nome solicitado após o encerramento de todos os fluxos e a geração dos checksums. Ao final de um backup comum, os serviços originalmente ativos são reiniciados.

Para a migração definitiva, use um caminho novo e `--keep-stopped`. Isso mantém a origem parada depois de uma cópia bem-sucedida e impede que ela receba alterações enquanto o tráfego muda de servidor. Se a cópia falhar, o script tenta reiniciar os serviços que estavam ativos. Confirme o estado com `docker compose ps -a` após uma interrupção do host ou do próprio processo.

```bash
python3 scripts/transfer.py backup /srv/backups/quallity-corte \
  --recipients /etc/quallity/destinatarios.txt --keep-stopped
```

Transfira o diretório inteiro por SSH, mantendo o manifesto com os arquivos criptografados. Guarde também uma cópia fora da VPS. Os backups dependem do acesso ao commit e à imagem exata do banco. Em um ambiente com registro restrito, disponibilize previamente a imagem Debian indicada por `TAR_IMAGE`, as imagens do Compose e a imagem exata do banco. Para transportar esta última, execute a exportação abaixo e transfira o arquivo por um canal confiável.

```bash
docker image save -o /srv/backups/quallity-postgres.tar \
  "$(docker inspect -f '{{.Config.Image}}' "$(docker compose ps -a -q db)")"
```

## 3. Restaurar no destino

Use um host isolado para o ensaio. Faça um clone novo do repositório, selecione o commit de `manifest.json` e mantenha o diretório sem `.env`. O script cria os volumes no destino. O Compose cria os contêineres quando você inicia a instalação. O script interrompe a restauração se já existirem contêineres ou volumes desse projeto, inclusive volumes vazios. Conserve a instalação atual até conferir os dados restaurados.

```bash
git clone https://github.com/suporte-maker/Quallity-VPS.git
cd Quallity-VPS
git checkout "$(python3 -c 'import json; print(json.load(open("/srv/backups/quallity-corte/manifest.json"))["commit"])')"
python3 scripts/transfer.py restore /srv/backups/quallity-corte \
  --identity /caminho-protegido/quallity.agekey
```

Se você arquivou a imagem do banco para uso offline, rode `docker load -i /srv/backups/quallity-postgres.tar` antes do comando de restauração. O script verifica os checksums dos arquivos, o commit e a identidade da imagem PostgreSQL. Em seguida restaura os volumes, confirma o estado de desligamento do banco e instala o `.env` com permissão `0600`. Caso a extração falhe, ele tenta remover apenas os volumes novos da própria tentativa. O destino permanece parado para a revisão das configurações.

Para manter o domínio durante a mudança de VPS, preserve a URL pública e os segredos recuperados. Se o domínio mudar, ajuste as URLs correspondentes no `.env` seguindo `.env.example`, confira os redirecionamentos do Auth e configure DNS e TLS no novo proxy. Antes de iniciar um ensaio com SMTP configurado, use um remetente e um servidor de teste. Em um cenário de alta disponibilidade, programe a cópia e a restauração por outro método compatível com seu limite de indisponibilidade.

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps -a
```

Se o site usa o Traefik da VPS, prepare a rede externa, o DNS e as variáveis do proxy conforme o README. No lugar dos comandos Compose acima, use `docker compose -f compose.yaml -f compose.traefik.yaml` com os mesmos subcomandos, inclusive ao reativar a origem. Uma cópia de rotina reinicia os contêineres originais com a configuração de rede que já possuíam.

## 4. Verificar antes de trocar o tráfego

1. Aponte somente o dispositivo de teste para a nova VPS, usando DNS de teste ou uma entrada local para o domínio. Confira o certificado e mantenha o acesso do público na instalação planejada para a janela.
2. Abra a página inicial e as rotas usadas por sua equipe. Confira os banners e a versão da interface.
3. Faça login com uma conta já existente. Abra o painel e teste uma ação permitida à função dessa conta.
4. Repita a consulta de contagens da etapa 1. Abra o endereço de uma imagem que já existia na origem, compare o SHA-256 e teste o envio e a leitura de uma imagem nova pelo fluxo autorizado.
5. Valide o estado dos serviços e a conclusão do serviço de inicialização. Registre commit, data da cópia, duração da indisponibilidade, contagens e resultado do teste.
6. Direcione o proxy ou o DNS ao destino. Mantenha a origem parada para que o mesmo domínio não receba gravações em dois bancos.

Para reverter antes de haver novas gravações, pare o destino, restaure o direcionamento anterior e execute `docker compose up -d` na origem. Se já houver gravações no destino, congele as entradas e reconcilie esses dados antes de reabrir a origem. Preserve os dois conjuntos até concluir a conferência.

[Backup físico do PostgreSQL](https://www.postgresql.org/docs/17/backup-file.html) · [Backup e restauração de volumes Docker](https://docs.docker.com/engine/storage/volumes/#back-up-restore-or-migrate-data-volumes) · [Manual do age](https://age-encryption.org/)
