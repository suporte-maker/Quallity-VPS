"""Prévia local do portal com a mesma página 404 de recuperação da VPS."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / 'dist'


class PortalHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != 404 or self.command not in ('GET', 'HEAD'):
            return super().send_error(code, message, explain)
        page = (DIST / '404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        if self.command == 'GET':
            self.wfile.write(page)


if __name__ == '__main__':
    handler = partial(PortalHandler, directory=str(DIST))
    with ThreadingHTTPServer(('127.0.0.1', 8000), handler) as server:
        print('Quallity Pró Saúde em http://localhost:8000', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
