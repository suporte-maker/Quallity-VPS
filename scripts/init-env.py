#!/usr/bin/env python3
"""Gera credenciais independentes para uma instalação nova, sem sobrescrever o .env."""
import argparse
import base64
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import secrets
import tempfile
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent


def origin(value):
    # Valores são escritos como literais dotenv. Apenas uma origem HTTP(S) é aceita.
    try:
        parsed = urlsplit(value)
        host_and_port = parsed.netloc
        valid = (
            parsed.scheme in {"http", "https"}
            and parsed.hostname
            and re.fullmatch(r"(?:[A-Za-z0-9.-]+|\[[0-9a-fA-F:]+\])(?::[0-9]+)?", host_and_port)
            and parsed.path in {"", "/"}
            and not parsed.query and not parsed.fragment
            and not any(c.isspace() for c in value)
            and (parsed.port is None or parsed.port > 0)
        )
    except ValueError:
        valid = False
    if not valid:
        raise argparse.ArgumentTypeError("Use uma origem HTTP(S), sem caminho ou credenciais.")
    return f"{parsed.scheme}://{host_and_port}"


def encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=")


def token(role, key, issued):
    claims = {"iss": "supabase", "role": role, "iat": issued, "exp": issued + 10 * 365 * 86400}
    parts = [encode(json.dumps(obj, separators=(",", ":")).encode())
             for obj in ({"alg": "HS256", "typ": "JWT"}, claims)]
    body = b".".join(parts)
    signature = hmac.new(key.encode(), body, hashlib.sha256).digest()
    return (body + b"." + encode(signature)).decode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-url", default="http://localhost:8080", type=origin,
                        help="Origem pública exata, incluindo porta quando necessário.")
    args = parser.parse_args()
    signing_key = secrets.token_hex(32)
    issued = int(time.time())
    values = {"SITE_URL": args.site_url, "POSTGRES_PASSWORD": secrets.token_hex(32),
              "JWT_SECRET": signing_key, "ANON_KEY": token("anon", signing_key, issued),
              "SERVICE_ROLE_KEY": token("service_role", signing_key, issued)}
    template = (ROOT / ".env.example").read_text(encoding="utf-8")
    for name, value in values.items():
        template, count = re.subn(rf"^{name}=.*$", lambda _: f"{name}={value}", template, flags=re.M)
        if count != 1:
            parser.exit(1, f"Modelo inválido para {name}.\n")

    # Link atômico impede rotação parcial e substituição por execuções simultâneas.
    fd, filename = tempfile.mkstemp(dir=ROOT, prefix=".env.")
    tmp = Path(filename)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as temp:
            temp.write(template)
            temp.flush()
            os.fsync(temp.fileno())
        os.link(tmp, ROOT / ".env")
    except FileExistsError:
        parser.exit(1, "O .env já existe. As credenciais em uso foram preservadas.\n")
    finally:
        tmp.unlink(missing_ok=True)
    print("Arquivo .env criado. Guarde uma cópia protegida junto ao backup dos volumes.")


if __name__ == "__main__":
    main()
