#!/usr/bin/env python3
"""Cria o primeiro administrador na API interna do Supabase Auth."""
import argparse
import getpass
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent

# O processo no container recebe a senha pela entrada padrão e a chave pelo ambiente.
CREATE_USER = """
let body = "";
for await (const chunk of process.stdin) body += chunk;
try {
  const result = await fetch("http://auth:9999/admin/users", {
    method: "POST", headers: {
      Authorization: "Bearer " + process.env.SERVICE_KEY,
      "Content-Type": "application/json",
    }, body,
  });
  if (!result.ok) {
    const detail = await result.json().catch(() => ({}));
    console.error("Auth respondeu HTTP " + result.status + ". " +
      (detail.msg || detail.message || detail.error_description || "Verifique o serviço auth."));
    process.exitCode = 1;
  }
} catch {
  console.error("Não foi possível acessar auth:9999 pela rede interna.");
  process.exitCode = 1;
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email")
    parser.add_argument("--nome", default="Administrador")
    parser.add_argument("--password-stdin", action="store_true",
                        help="Recebe a senha em uma linha da entrada padrão para automação.")
    args = parser.parse_args()
    if args.password_stdin:
        password = sys.stdin.readline().rstrip("\r\n")
    else:
        password = getpass.getpass("Senha do administrador (mínimo de 12 caracteres): ")
        if password != getpass.getpass("Repita a senha: "):
            parser.exit(1, "As senhas informadas são diferentes.\n")
    if len(password) < 12:
        parser.exit(1, "Use pelo menos 12 caracteres.\n")
    payload = {"email": args.email, "password": password, "email_confirm": True,
               "app_metadata": {"site_admin": True, "site_editor": True},
               "user_metadata": {"nome": args.nome}}
    command = ["docker", "compose", "exec", "-T", "storage", "node", "--input-type=module", "-e", CREATE_USER]
    try:
        subprocess.run(command, input=json.dumps(payload), text=True, cwd=ROOT, check=True)
    except FileNotFoundError:
        parser.exit(1, "Instale o Docker com o plugin Compose.\n")
    except subprocess.CalledProcessError as exc:
        parser.exit(exc.returncode, "A criação do administrador não foi concluída.\n")
    print("Administrador criado. Use o e-mail e a senha na página /gestao/.")


if __name__ == "__main__":
    main()
