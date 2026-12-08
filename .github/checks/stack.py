"""Teste de integração para o ambiente descartável criado pelo workflow."""
import base64
import http.cookiejar
import json
import os
import sys
import urllib.request
from pathlib import Path

env = dict(line.split("=", 1) for line in Path(".env").read_text().splitlines()
           if line and not line.startswith("#") and "=" in line)
url = env["SITE_URL"]
if url != "http://localhost:8080":
    raise SystemExit("O teste requer a origem local descartável da CI.")
client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
email = "operador@example.test"
password = os.environ["SMOKE_PASSWORD"]
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPioAAAAASUVORK5CYII=")


def request(path, body=None, headers=None):
    headers = {"Origin": url, **(headers or {})}
    if isinstance(body, dict):
        body = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url + path, data=body, headers=headers)
    with client.open(req, timeout=15) as resp:
        return resp.read()


def data(path, body=None, headers=None):
    return json.loads(request(path, body, headers))


for page in ["/", "/design-system/fundamentos/", "/manuais/", "/cancelamento/", "/gestao/"]:
    assert b"<html" in request(page).lower(), page
assert len(data("/api/portal")["banners"]) >= 1
assert data("/api/gestao/me")["user"] is None
data("/api/gestao/login", {"email": email, "senha": password})
assert data("/api/gestao/me")["user"]["email"] == email
assert isinstance(data("/api/gestao/equipe")["escala"], list)

key = "smoke/prova.png"
if sys.argv[1] == "write":
    result = data("/auth/v1/token?grant_type=password", {"email": email, "password": password},
                  {"apikey": env["ANON_KEY"]})
    request("/storage/v1/object/site-images/" + key, png, {
        "Authorization": "Bearer " + result["access_token"], "apikey": env["ANON_KEY"],
        "Content-Type": "image/png",
    })
assert request("/storage/v1/object/public/site-images/" + key) == png
print("Páginas, login do operador, painel, metadados e bytes da imagem conferidos.")
