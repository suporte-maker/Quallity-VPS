export const origin = new URL(process.env.SITE_URL || 'http://localhost:8080').origin;
export const anon = process.env.ANON_KEY;
const secret = process.env.SERVICE_ROLE_KEY;
if (!anon || !secret) throw new Error('Configure ANON_KEY e SERVICE_ROLE_KEY.');

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function reject(status, message) { throw new HttpError(status, message); }
export const json = (data, status = 200, headers = {}) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
});
export function field(value, min, max, name, multiline = false) {
  if (typeof value !== 'string') reject(400, 'Confira ' + name + '.');
  const clean = value.replace(/\r\n?/g, '\n').trim();
  const forbidden = multiline ? /[\x00-\x09\x0b-\x1f]/ : /[\x00-\x1f]/;
  if (clean.length < min || clean.length > max || forbidden.test(clean)) reject(400, 'Confira ' + name + '.');
  return clean;
}
export function email(value) {
  const str = field(value, 3, 254, 'o e-mail').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) reject(400, 'Informe um e-mail válido.');
  return str;
}
export async function parseJson(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) reject(415, 'Envie dados JSON.');
  const raw = await req.text();
  if (Buffer.byteLength(raw) > 16384) reject(413, 'Conteúdo muito grande.');
  let value;
  try { value = JSON.parse(raw); } catch { reject(400, 'Dados inválidos.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) reject(400, 'Dados inválidos.');
  return value;
}
export function call(url, token, method = 'GET', data, extraHeaders = {}) {
  const headers = { 'Authorization': 'Bearer ' + token, apikey: anon, ...extraHeaders };
  const init = { method, headers, redirect: 'manual', signal: AbortSignal.timeout(10000) };
  if (data !== undefined) {
    init.body = data instanceof Uint8Array ? data : JSON.stringify(data);
    headers['content-type'] ??= 'application/json';
  }
  return fetch(url, init);
}
export function auth(path, token, method, data) {
  return call('http://auth:9999' + path, token, method, data);
}
export function admin(path, method, data) {
  return auth('/admin/' + path, secret, method, data);
}
export function rest(path, token = anon, method, data, headers) {
  return call('http://rest:3000/' + path, token, method, data, headers);
}
export function media(key, token, method, bytes) {
  return call('http://gateway:8000/storage/v1/object/site-images/' + encodeURIComponent(key),
    token, method, bytes, bytes ? { 'content-type': 'image/webp', 'cache-control': '31536000' } : {});
}
