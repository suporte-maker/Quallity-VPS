#!/usr/bin/env python3
"""Backup físico e restauração do Quallity-VPS. Consulte docs/migracao.md."""
import argparse
import fcntl
import hashlib
import json
import os
import shutil
import signal
import subprocess as sp
import sys
import tempfile
import uuid
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENV = ROOT / ".env"
# A imagem do banco pode oferecer apenas o tar do BusyBox, sem suporte a xattrs.
TAR_IMAGE = "debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e"
VOLUMES = {
    "db-data": ("db", "/var/lib/postgresql/data"),
    "db-config": ("db", "/etc/postgresql-custom"),
    "storage-data": ("storage", "/var/lib/storage"),
}
FILES = ["env.age", *(key + ".tar.gz.age" for key in VOLUMES)]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(*command):
    return sp.check_output(command, text=True, cwd=ROOT).strip()


def run(*command):
    sp.run(command, check=True, cwd=ROOT)


def pipe(source, target):
    """Espera os dois lados para detectar, inclusive, um tar incompleto."""
    with sp.Popen(source, stdout=sp.PIPE, cwd=ROOT) as first:
        try:
            with sp.Popen(target, stdin=first.stdout, cwd=ROOT) as last:
                first.stdout.close()
                out_code = last.wait()
                in_code = first.wait()
            require(in_code == out_code == 0, "O fluxo de dados falhou.")
        finally:
            if first.poll() is None:
                first.kill()


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def commit():
    revision = read("git", "rev-parse", "HEAD")
    require(not read("git", "status", "--porcelain", "--untracked-files=normal"),
            "Use um checkout limpo, com as alterações do projeto versionadas.")
    return revision


def compose(env):
    return ["docker", "compose", "--env-file", str(env), "-f", str(ROOT / "compose.yaml")]


def config(dc):
    # A saída contém credenciais resolvidas. Nunca enviar ao terminal.
    return json.loads(read(*dc, "config", "--format", "json"))


def volume_names(spec):
    return {key: spec["volumes"][key]["name"] for key in VOLUMES}


def remote_mounts(dc, spec, names):
    for name, (service, destination) in VOLUMES.items():
        cid = read(*dc, "ps", "-a", "-q", service)
        require(cid and "\n" not in cid, f"Contêiner único obrigatório para {service}.")
        mounts = json.loads(read("docker", "inspect", "-f", "{{json .Mounts}}", cid))
        require(any(m["Destination"] == destination and m.get("Name") == names[name] for m in mounts),
                f"A montagem de {name} diverge do Compose.")
    cid = read(*dc, "ps", "-a", "-q", "db")
    image_id = read("docker", "inspect", "-f", "{{.Image}}", cid)
    require(image_id == image_info(spec["services"]["db"]["image"])["id"],
            "A imagem de banco em execução diverge da imagem configurada.")
    return image_id


def image_info(ref):
    fields = read("docker", "image", "inspect", "-f", "{{.Id}} {{.Os}} {{.Architecture}}", ref).split()
    return dict(zip(("id", "os", "arch"), fields))


def ensure_image(ref):
    result = sp.run(["docker", "image", "inspect", ref], stdout=sp.DEVNULL, stderr=sp.DEVNULL)
    if result.returncode != 0:
        run("docker", "pull", ref)


def helper(image, name, program, *args, write=False):
    options = "type=volume,src=" + name + ",dst=/payload,volume-nocopy"
    if not write:
        options += ",readonly"
    return ["docker", "run", "--rm", "-i", "--network", "none", "--user", "0",
            "--mount", options, "--entrypoint", program, image, *args]


def verify_idle(names):
    for name in names.values():
        require(not read("docker", "ps", "-q", "--filter", "volume=" + name),
                f"Volume {name} em uso por um contêiner ativo.")


def verify_shutdown(image, name):
    # PGDATA pode ser a raiz do volume ou um subdiretório, conforme a imagem.
    program = """
set -eu
control=$(find /payload -type f -path '*/global/pg_control' -print | head -n 1)
test -n "$control"
pgdata=${control%/global/pg_control}
LC_ALL=C pg_controldata "$pgdata" |
  grep -Eq '^Database cluster state:[[:space:]]+shut down$'
"""
    run(*helper(image, name, "sh", "-c", program))


def backup(args):
    dc = compose(ENV)
    require(ENV.is_file(), "Arquivo .env ausente na raiz.")
    require(args.recipients.is_file(), "Arquivo de destinatários age ausente.")
    require(not args.bundle.is_relative_to(ROOT), "Escolha um destino fora do repositório.")
    require(not args.bundle.exists(), "O destino da cópia já existe.")
    spec = config(dc)
    names = volume_names(spec)
    ensure_image(TAR_IMAGE)
    image = remote_mounts(dc, spec, names)
    manifest = {"format": 1, "created_utc": datetime.now(timezone.utc).isoformat(),
                "commit": commit(), "postgres": image_info(image)}
    args.bundle.parent.mkdir(parents=True, exist_ok=True)
    # O rename torna o conjunto visível apenas após concluir todos os arquivos.
    with tempfile.TemporaryDirectory(dir=args.bundle.parent, prefix=".quallity-") as work:
        tmp = Path(work)
        encrypt = ["age", "-R", str(args.recipients)]
        run(*encrypt, "-o", str(tmp / "env.age"), str(ENV))
        running = read(*dc, "ps", "--status", "running", "--services").splitlines()
        require("storage-init" not in running, "Aguarde a inicialização ou migração terminar.")
        completed = False
        try:
            if running:
                run(*dc, "stop", "-t", "120", *running)
            verify_idle(names)
            verify_shutdown(image, names["db-data"])
            for key, name in names.items():
                pipe(helper(TAR_IMAGE, name, "tar", "--numeric-owner", "--xattrs", "--xattrs-include=*", "-czf", "-", "-C", "/payload", "."),
                     [*encrypt, "-o", str(tmp / (key + ".tar.gz.age"))])
            manifest["sha256"] = {file: sha256(tmp / file) for file in FILES}
            (tmp / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
            require(not args.bundle.exists(), "O destino da cópia já existe.")
            tmp.rename(args.bundle)
            completed = True
        finally:
            if running and not (completed and args.keep_stopped):
                run(*dc, "start", *running)
    print(f"Cópia concluída em {args.bundle}.")


def check_bundle(bundle):
    manifest = json.loads((bundle / "manifest.json").read_text())
    require(manifest["format"] == 1 and set(manifest["sha256"]) == set(FILES),
            "Manifesto de cópia incompatível.")
    for file in FILES:
        require(sha256(bundle / file) == manifest["sha256"][file], f"Checksum divergente em {file}.")
    return manifest


def restore(args):
    require(not os.path.lexists(ENV), "O destino já possui .env. Use um checkout novo.")
    require(args.identity.is_file(), "Arquivo de identidade age ausente.")
    manifest = check_bundle(args.bundle)
    require(commit() == manifest["commit"], "Faça checkout do commit indicado no manifest.json.")
    decrypt = ["age", "-d", "-i", str(args.identity)]
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=".quallity-") as work:
        env = Path(work) / "ambiente"
        run(*decrypt, "-o", str(env), str(args.bundle / "env.age"))
        dc = compose(env)
        spec = config(dc)
        names = volume_names(spec)
        require(not read(*dc, "ps", "-a", "-q"), "O projeto de destino já possui contêineres.")
        existing = set(read("docker", "volume", "ls", "--format", "{{.Name}}").splitlines())
        require(existing.isdisjoint(names.values()), "O destino já possui volumes do projeto.")
        ref = spec["services"]["db"]["image"]
        ensure_image(ref)
        ensure_image(TAR_IMAGE)
        image = image_info(ref)
        require(image == manifest["postgres"], "Origem e destino precisam da mesma imagem e arquitetura de PostgreSQL.")
        token = uuid.uuid4().hex
        created = []
        try:
            for key, name in names.items():
                run("docker", "volume", "create", "--label", "com.docker.compose.project=" + spec["name"],
                    "--label", "com.docker.compose.volume=" + key, "--label", "quallity.restore=" + token, name)
                owner = read("docker", "volume", "inspect", "-f", '{{index .Labels "quallity.restore"}}', name)
                require(owner == token, f"Outro processo criou o volume {name}.")
                created.append(name)
                pipe([*decrypt, str(args.bundle / (key + ".tar.gz.age"))],
                     helper(TAR_IMAGE, name, "tar", "--numeric-owner", "--xattrs", "--xattrs-include=*", "-xzpf", "-", "-C", "/payload", write=True))
            verify_shutdown(image["id"], names["db-data"])
            # Criação exclusiva, inclusive se outro operador criar .env durante a cópia.
            os.chmod(env, 0o600)
            os.link(env, ENV)
        except BaseException:
            for volume in reversed(created):
                sp.run(["docker", "volume", "rm", volume], check=False)
            raise
    print("Dados restaurados. Revise a URL e o proxy antes de iniciar o Compose.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    save = sub.add_parser("backup", help="cria uma cópia offline criptografada")
    save.add_argument("bundle", type=Path, help="novo diretório local de destino")
    save.add_argument("--recipients", type=Path, required=True)
    save.add_argument("--keep-stopped", action="store_true", help="mantém a origem parada após sucesso")
    load = sub.add_parser("restore", help="restaura um conjunto em um projeto vazio")
    load.add_argument("bundle", type=Path)
    load.add_argument("--identity", type=Path, required=True)
    args = parser.parse_args()
    args.bundle = args.bundle.resolve()
    key_field = "recipients" if args.action == "backup" else "identity"
    setattr(args, key_field, getattr(args, key_field).resolve())
    os.umask(0o077)
    for tool in ("docker", "git", "age"):
        require(shutil.which(tool), f"Instale {tool} antes de continuar.")
    # Um segundo backup não pode religar a origem enquanto o primeiro ainda copia.
    lock_dir = Path(tempfile.gettempdir()) / f"quallity-vps-transfer-{os.getuid()}"
    lock_dir.mkdir(mode=0o700, exist_ok=True)
    info = lock_dir.lstat()
    require(lock_dir.is_dir() and not lock_dir.is_symlink() and info.st_uid == os.getuid()
            and info.st_mode & 0o077 == 0, "Diretório de bloqueio sem proteção.")
    with (lock_dir / "operacao").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError("Outra operação de backup ou restauração está em andamento.") from None
        if args.action == "backup":
            backup(args)
        else:
            restore(args)


if __name__ == "__main__":
    def interrupt(signum, frame):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, interrupt)
    try:
        main()
    except (ValueError, KeyError, OSError, sp.SubprocessError) as error:
        print(f"Falha: {error}", file=sys.stderr)
        sys.exit(1)
