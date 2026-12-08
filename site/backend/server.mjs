import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { json, origin, reject } from './supabase.mjs';
import { current, manageAccounts, signIn, signOut } from './accounts.mjs';
import { edit, publicPortal } from './portal.mjs';
import { receberFormulario } from './formularios.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.json':'application/json', '.md':'text/plain; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.ico':'image/x-icon', '.avif':'image/avif',
  '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf', '.pdf':'application/pdf',
  '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg', '.m4a':'audio/mp4',
};
const limits = new Map();
const windowMs = 15 * 60 * 1000;
setInterval(() => {
  for (const [key, value] of limits) if (value.exp <= Date.now()) limits.delete(key);
}, windowMs).unref();
function allow(key, max) {
  let item = limits.get(key);
  if (!item || item.exp <= Date.now()) {
    item = { n:0, exp:Date.now() + windowMs };
    limits.set(key,item);
  }
  return ++item.n <= max;
}
async function bounded(input, limit) {
  if (+input.headers['content-length'] > limit) reject(413,'O envio excedeu o limite de tamanho.');
  const parts = [];
  let size = 0;
  for await (const chunk of input) {
    size += chunk.length;
    if (size > limit) reject(413,'O envio excedeu o limite de tamanho.');
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}
async function makeRequest(input, url) {
  const headers = new Headers();
  for (const [k,v] of Object.entries(input.headers)) if (typeof v === 'string') headers.set(k,v);
  const method = input.method;
  const options = {method, headers};
  if (!['GET','HEAD'].includes(method)) {
    const cap = url.pathname.startsWith('/storage/v1/') ? 12*1024*1024 :
      url.pathname.startsWith('/api/formularios/') ? 4*1024*1024+64000 :
      url.pathname === '/api/gestao/banner' ? 2530000 : 16384;
    options.body = await bounded(input,cap);
  }
  return new Request(url, options);
}
async function proxy(req, url) {
  const headers = new Headers();
  for (const key of ['accept','authorization','apikey','content-type','cache-control','x-upsert','range','if-none-match','if-modified-since','content-range']) {
    if (req.headers.has(key)) headers.set(key, req.headers.get(key));
  }
  const options = { method:req.method, headers, redirect:'manual', signal:AbortSignal.timeout(30000) };
  if (!['GET','HEAD'].includes(req.method)) options.body = await req.arrayBuffer();
  const r = await fetch('http://gateway:8000' + url.pathname + url.search, options);
  const safe = new Headers();
  for (const key of ['content-type','cache-control','etag','last-modified','accept-ranges','content-range','content-disposition','content-security-policy','x-content-type-options','location','retry-after']) {
    if (r.headers.has(key)) safe.set(key,r.headers.get(key));
  }
  return new Response(r.body, {status:r.status,headers:safe});
}
async function api(req, url, ip) {
  const route = url.pathname;
  if (route === '/healthz') return json({ok:true});
  if (route.startsWith('/storage/v1/') || route.startsWith('/auth/v1/')) return proxy(req,url);
  if (route.startsWith('/rest/v1/')) reject(404,'Rota indisponível.');
  if (route === '/api/portal' && req.method === 'GET') return publicPortal();
  if (route === '/api/canal' && req.method === 'GET') return json({ativo:false});
  if (route.startsWith('/api/formularios/')) return receberFormulario(req,fetch,() => allow('form/'+ip,20));
  if (!route.startsWith('/api/gestao/')) reject(404,'Rota indisponível.');
  if (!['GET','HEAD'].includes(req.method) && req.headers.get('origin') !== origin) reject(403,'Origem inválida.');
  const action = route.slice('/api/gestao/'.length);
  if (['login','ativar'].includes(action) && req.method === 'POST') {
    if (!allow('login/'+ip,60)) reject(429,'Aguarde antes de tentar novamente.');
    return signIn(req,action);
  }
  const {user,token} = await current(req);
  if (action === 'me' && req.method === 'GET') return json({user:user || null, ownerIdentity:false});
  if (action === 'sair' && req.method === 'POST') return signOut(token);
  if (!user) reject(401,'Entre para acessar o painel.');
  if (['usuarios','perfil','desativar','convite'].includes(action)) return manageAccounts(req,action,user);
  return edit(req,action,token);
}
async function send(res, response, head) {
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (head || !response.body) { await response.body?.cancel(); res.end(); }
  else await pipeline(Readable.fromWeb(response.body),res);
}
async function serveFile(req,res,url) {
  if (!['GET','HEAD'].includes(req.method)) reject(405,'Método inválido.');
  let decoded;
  try { decoded = decodeURIComponent(url.pathname); } catch { reject(400,'Caminho inválido.'); }
  if (decoded.includes('\0') || decoded.includes('\\') || decoded.split('/').some(p => p.startsWith('.'))) reject(404,'Página não encontrada.');
  let target = path.join(root,decoded);
  let info = await stat(target).catch(() => null);
  if (info?.isDirectory()) {
    if (!url.pathname.endsWith('/')) {
      res.writeHead(308,{Location: origin + url.pathname + '/' + url.search});
      res.end();
      return;
    }
    target = path.join(target,'index.html');
    info = await stat(target).catch(() => null);
  }
  let code = 200;
  if (!info?.isFile()) { code = 404; target = path.join(root,'404.html'); info = await stat(target); }
  const tag = '"' + info.size.toString(16) + '-' + Math.trunc(info.mtimeMs).toString(16) + '"';
  const headers = {
    'Content-Type':mime[path.extname(target)] || 'application/octet-stream', ETag:tag,
    'Content-Length':info.size, 'Accept-Ranges':'bytes', 'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-cache',
  };
  if (code === 200 && req.headers['if-none-match'] === tag) {
    res.writeHead(304, {ETag:tag});res.end();return;
  }
  let slice;
  const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  if (code === 200 && range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, info.size-Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]),info.size-1) : info.size-1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start || start >= info.size) {
      res.writeHead(416,{'Content-Range':'bytes */'+info.size});res.end();return;
    }
    code = 206; slice = {start,end};
    headers['Content-Length'] = end-start+1;
    headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+info.size;
  }
  res.writeHead(code,headers);
  if (req.method === 'HEAD') res.end();
  else await pipeline(createReadStream(target,slice),res);
}
const server = http.createServer(async (input,res) => {
  try {
    const url = new URL(input.url,origin);
    if (!input.url.startsWith('/') || input.url.startsWith('//') || url.origin !== origin) reject(400,'URL inválida.');
    if (!/^\/(?:api\/|auth\/v1\/|storage\/v1\/|rest\/v1\/|healthz$)/.test(url.pathname)) {
      await serveFile(input,res,url);
      return;
    }
    const req = await makeRequest(input,url);
    const forwarded = req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
    const ip = process.env.TRUST_PROXY === 'true' && forwarded && isIP(forwarded)
      ? forwarded : input.socket.remoteAddress || 'local';
    await send(res, await api(req,url,ip), input.method === 'HEAD');
  } catch (err) {
    if (res.headersSent || res.destroyed) { res.destroy();return; }
    const status = err.status || 503;
    await send(res,json({erro:err.status ? err.message : 'Serviço temporariamente indisponível.'},status),input.method === 'HEAD');
  }
});
server.requestTimeout = 35000;
server.headersTimeout = 15000;
server.listen(8080,'0.0.0.0');
