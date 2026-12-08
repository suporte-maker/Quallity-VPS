import { admin, anon, auth, email, field, json, origin, parseJson, reject } from './supabase.mjs';

const cookieName = origin.startsWith('https:') ? '__Host-quallity' : 'quallity_local';
const cookie = (value, age) => cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age='
  + age + (origin.startsWith('https:') ? '; Secure' : '');
const disabled = account => account.banned_until && Date.parse(account.banned_until) > Date.now();
function profile(account) {
  if (account?.app_metadata?.site_editor !== true || disabled(account)) return null;
  return { id: account.id, email: account.email, nome: account.user_metadata?.nome || account.email,
    papel: account.app_metadata.site_admin === true ? 'admin' : 'editor' };
}
function session(data) {
  if (!profile(data.user) || !data.access_token) reject(403, 'Esta conta não tem acesso à gestão.');
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(data.access_token, Math.min(86400, Number(data.expires_in) || 3600)) });
}
export async function current(req) {
  const pair = (req.headers.get('cookie') || '').split(/;\s*/).find(part => part.startsWith(cookieName + '='));
  const token = pair?.slice(cookieName.length + 1);
  if (!token) return {};
  const response = await auth('/user', token);
  if ([401, 403].includes(response.status)) return {};
  if (!response.ok) reject(503, 'O serviço de acesso está indisponível.');
  return { token, user: profile(await response.json()) };
}
export async function signIn(req, action) {
  const data = await parseJson(req);
  if (action === 'login') {
    if (typeof data.senha !== 'string' || !data.senha.length || data.senha.length > 200) reject(400, 'Confira a senha.');
    const result = await auth('/token?grant_type=password', anon, 'POST', { email: email(data.email), password: data.senha });
    if (result.status === 429) reject(429, 'Aguarde antes de tentar novamente.');
    if (!result.ok) reject(result.status >= 500 ? 503 : 401, 'Não foi possível entrar com esse e-mail e senha.');
    return session(await result.json());
  }
  if (typeof data.senha !== 'string' || data.senha.length < 12 || data.senha.length > 200) reject(400, 'Use uma senha entre 12 e 200 caracteres.');
  const match = /^(invite|recovery)\.([a-zA-Z0-9_-]{20,160})$/.exec(data.token || '');
  if (!match) reject(400, 'O convite é inválido.');
  const verified = await auth('/verify', anon, 'POST', { type: match[1], token_hash: match[2] });
  if (!verified.ok) reject(403, 'O convite é inválido ou expirou. Solicite um novo acesso.');
  const dataSession = await verified.json();
  if (!profile(dataSession.user)) reject(403, 'Esta conta não tem acesso à gestão.');
  const saved = await auth('/user', dataSession.access_token, 'PUT', { password: data.senha });
  if (!saved.ok) reject(400, 'O serviço de acesso recusou a senha. Solicite um novo convite para tentar novamente.');
  return session(dataSession);
}
export async function signOut(token) {
  if (token) await auth('/logout?scope=local', token, 'POST');
  return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
}
async function adminData(path, method, body) {
  const res = await admin(path, method, body);
  if (!res.ok) reject(res.status >= 500 ? 503 : 400, 'A operação de usuários não foi concluída pelo Supabase.');
  return res.json();
}
async function accounts() {
  const rows = [];
  for (let page = 1; ; page++) {
    const result = await adminData('users?page=' + page + '&per_page=100');
    rows.push(...result.users);
    if (result.users.length < 100) return rows;
  }
}
function role(value) {
  if (!['editor', 'admin'].includes(value)) reject(400, 'Escolha um perfil válido.');
  return { site_editor: true, site_admin: value === 'admin' };
}
export async function manageAccounts(req, action, viewer) {
  if (viewer.papel !== 'admin') reject(403, 'Apenas administradores podem gerenciar usuários.');
  if (action === 'usuarios' && req.method === 'GET') {
    const list = (await accounts()).filter(a => a.app_metadata?.site_editor || a.app_metadata?.site_disabled);
    return json(list.map(a => ({
      id: a.id, nome: a.user_metadata?.nome || a.email, email: a.email, papel: a.app_metadata.site_admin ? 'admin' : 'editor',
      ativo: !disabled(a) && a.app_metadata.site_editor === true, ativado: Boolean(a.last_sign_in_at),
    })));
  }
  if (req.method !== 'POST') reject(405, 'Método inválido.');
  const data = await parseJson(req);
  if (action === 'convite') {
    const address = email(data.email);
    const nome = field(data.nome, 2, 80, 'o nome');
    const claims = role(data.papel);
    const existing = (await accounts()).find(a => a.email?.toLowerCase() === address);
    if (existing?.id === viewer.id) reject(409, 'Peça a outro administrador para renovar o seu acesso.');
    if (existing && !existing.app_metadata?.site_editor && !existing.app_metadata?.site_disabled) reject(409, 'Esta conta já existe fora do painel.');
    const type = existing?.email_confirmed_at ? 'recovery' : 'invite';
    if (existing && disabled(existing)) await adminData('users/' + existing.id, 'PUT', { ban_duration: 'none' });
    const link = await adminData('generate_link', 'POST', { type, email: address, data: { nome }, redirect_to: origin + '/gestao/' });
    const id = existing?.id || link.id;
    if (!id || !link.hashed_token) reject(503, 'O serviço não gerou o convite.');
    await adminData('users/' + id, 'PUT', { app_metadata: { ...claims, site_disabled: false }, user_metadata: { nome } });
    return json({ enviado: false, link: origin + '/gestao/#convite=' + type + '.' + link.hashed_token }, 201);
  }
  if (!['perfil', 'desativar'].includes(action)) reject(404, 'Rota indisponível.');
  if (!/^[0-9a-f-]{36}$/.test(data.id || '') || data.id === viewer.id) reject(409, 'Preserve o seu próprio acesso.');
  const account = await adminData('users/' + data.id);
  if (!account.app_metadata?.site_editor) reject(404, 'Conta indisponível no painel.');
  const update = action === 'perfil' ? { app_metadata: role(data.papel) }
    : { ban_duration: '876000h', app_metadata: { site_editor: false, site_admin: false, site_disabled: true } };
  await adminData('users/' + data.id, 'PUT', update);
  return json({ ok: true });
}
