import { randomUUID } from 'node:crypto';
import { originais, linkBanner } from '../dist/destaques.js';
import { email, field, json, media, parseJson, reject, rest } from './supabase.mjs';

const imagePrefix = '/storage/v1/object/public/site-images/';
const monthNow = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).format(new Date());
const stale = () => reject(409, 'Outra pessoa alterou o painel. Confira os dados e tente novamente.');

async function readConfig(token) {
  const res = await rest('portal_config?id=eq.1', token);
  if (!res.ok) reject(503, 'Não foi possível consultar o painel.');
  const [config] = await res.json();
  if (!config) reject(403, 'Configuração indisponível para esta conta.');
  return config;
}
async function save(config, token, change) {
  const res = await rest('portal_config?id=eq.1&rev=eq.' + config.rev, token, 'PATCH',
    { ...change, rev: config.rev + 1 }, { Prefer: 'return=representation' });
  if (!res.ok) reject(503, 'Não foi possível salvar as alterações.');
  if (!(await res.json()).length) stale();
}
export async function publicPortal() {
  const res = await rest('rpc/portal_publico');
  if (!res.ok) reject(503, 'Não foi possível consultar o plantão.');
  return json(await res.json());
}
function team(config) {
  const mesAtual = monthNow();
  const escala = [...config.escala].sort((a,b) => a.mes.localeCompare(b.mes))
    .map(e => ({...e, nome: config.corretores.find(c => c.id === e.corretor)?.nome}));
  const active = escala.filter(e => e.mes <= mesAtual).at(-1)?.corretor;
  return { mesAtual, escala, banners: config.banners, corretores: config.corretores
    .map(c => ({...c, atual: c.id === active}))
    .sort((a,b) => Number(b.atual)-Number(a.atual) || a.nome.localeCompare(b.nome,'pt-BR')) };
}
function brokers(config, action, data) {
  const list = [...config.corretores];
  const index = list.findIndex(c => c.id === data.id);
  if (data.id && index < 0) reject(404, 'Corretor não encontrado.');
  if (action === 'remover-corretor') {
    if (index < 0) reject(404, 'Corretor não encontrado.');
    if (config.escala.some(e => e.corretor === data.id)) reject(409, 'Este corretor consta da escala e precisa ser preservado.');
    list.splice(index, 1);
  } else {
    const nome = field(data.nome, 2, 80, 'o nome de atendimento');
    const telefone = String(data.telefone || '').replace(/[^0-9]/g,'');
    if (!/^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(telefone)) reject(400, 'Informe o WhatsApp brasileiro com DDD.');
    if (!['corretora','corretor','neutro'].includes(data.tratamento)) reject(400, 'Escolha o tratamento.');
    const row = {id: data.id || randomUUID(), nome, telefone, tratamento: data.tratamento, email: data.email ? email(data.email) : null};
    if (index < 0) list.push(row);
    else list[index] = row;
  }
  return { corretores: list };
}
function schedule(config, action, data) {
  const today = monthNow();
  const mes = action === 'plantao' ? today : data.mes;
  if (!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(mes || '') || mes < today) reject(400, 'Escolha o mês atual ou um mês futuro.');
  const before = config.escala.find(e => e.mes === mes);
  if (action !== 'plantao' && (before?.corretor || null) !== (data.anterior || null)) stale();
  const escala = config.escala.filter(e => e.mes !== mes);
  if (action === 'cancelar-escala') {
    if (mes === today || !before) reject(409, 'Escolha um mês futuro já programado.');
  } else {
    if (!config.corretores.some(c => c.id === data.id)) reject(404, 'Corretor não encontrado.');
    escala.push({ mes, corretor: data.id });
  }
  return { escala };
}
function order(list, data) {
  const { antes, depois } = data;
  if (!Array.isArray(antes) || !Array.isArray(depois) || depois.length !== antes.length ||
      new Set(depois).size !== depois.length || depois.some(id => !antes.includes(id))) reject(400, 'Confira a ordem dos banners.');
  if (JSON.stringify(antes) !== JSON.stringify(list.map(b => b.id))) stale();
  return depois.map(id => list.find(b => b.id === id));
}
async function storeFile(file, token) {
  if (typeof file.arrayBuffer !== 'function' || file.type !== 'image/webp' || file.size > 2500000) reject(415, 'Escolha um WebP válido de até 2,5 MB.');
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length < 20 || bytes.toString('ascii',0,4) !== 'RIFF' || bytes.toString('ascii',8,12) !== 'WEBP') reject(415, 'Escolha uma imagem WebP válida.');
  const key = randomUUID() + '.webp';
  if (!(await media(key, token, 'POST', bytes)).ok) reject(503, 'O Storage não confirmou o envio da imagem.');
  return imagePrefix + key;
}
async function imageFields(req) {
  if (!req.headers.get('content-type')?.startsWith('multipart/form-data')) return { data: await parseJson(req) };
  try {
    const form = await req.formData();
    const raw = form.get('dados');
    if (typeof raw !== 'string' || raw.length > 16384) reject(400, 'Confira os dados do banner.');
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) reject(400, 'Confira os dados do banner.');
    return { data, file: form.get('imagem') };
  } catch { reject(400, 'Confira os dados do banner.'); }
}
async function banner(config, req, token) {
  const { data, file } = await imageFields(req);
  const previous = config.banners.find(b => b.id === data.id);
  if (data.id && !previous) reject(404, 'Banner não encontrado.');
  if (previous && previous.versao !== data.versao) stale();
  const onlyImage = data.formato === 'imagem';
  if (!['imagem','texto'].includes(data.formato) || typeof data.visivel !== 'boolean') reject(400, 'Confira o formato e a visibilidade.');
  if (onlyImage && !linkBanner(data.destino)) reject(400, 'Use uma página deste portal ou um endereço HTTPS fora do site antigo.');
  const updated = {
    id: previous?.id || randomUUID(), visivel: data.visivel, versao: (previous?.versao || 0) + 1,
    destino: onlyImage ? data.destino : null, descricao: field(data.descricao ?? '', onlyImage ? 0 : 2, 180, 'a descrição'),
    titulo: onlyImage ? previous?.titulo || '' : field(data.titulo,2,120,'o título',true),
    texto: onlyImage ? previous?.texto || '' : field(data.texto || '',0,240,'o texto',true),
    acoes: previous?.acoes || [], url: previous?.url || null,
  };
  if (!onlyImage) {
    if (!Array.isArray(data.acoes) || data.acoes.length > 2) reject(400, 'Confira os botões.');
    updated.acoes = data.acoes.map(a => {
      if (!a || !linkBanner(a.url)) reject(400, 'Confira o endereço de cada botão.');
      return {url:a.url, rotulo:field(a.rotulo,1,45,'o texto do botão')};
    });
  }
  if (file) updated.url = await storeFile(file, token);
  else if (!previous) reject(400,'Escolha uma imagem para o novo banner.');
  else if (data.restaurar && originais.some(b => b.id === previous.id)) updated.url = null;
  const banners = previous ? config.banners.map(b => b.id === previous.id ? updated : b) : [...config.banners, updated];
  try {
    await save(config, token, {banners});
  } catch (error) {
    // Uma falha de transporte pode ocorrer depois do COMMIT. Só remova o upload quando o conflito for confirmado.
    if (error.status === 409 && file) await removeFile(updated.url, token);
    throw error;
  }
  if (previous?.url && previous.url !== updated.url) await removeFile(previous.url, token);
  return json({id:updated.id}, previous ? 200 : 201);
}
async function removeFile(url, token) {
  if (!url?.startsWith(imagePrefix)) return;
  const key = url.slice(imagePrefix.length);
  if (!/^[0-9a-f-]{36}\.webp$/.test(key)) return;
  try {
    if (!(await media(key, token, 'DELETE')).ok) console.warn('Verificar limpeza do arquivo substituído no Storage:',key);
  } catch { console.warn('Verificar limpeza do arquivo substituído no Storage:',key); }
}
export async function edit(req, action, token) {
  const config = await readConfig(token);
  if (action === 'equipe' && req.method === 'GET') return json(team(config));
  if (req.method !== 'POST') reject(405, 'Método inválido.');
  if (action === 'banner') return banner(config, req, token);
  const data = await parseJson(req);
  let change;
  let removed;
  if (['corretor','remover-corretor'].includes(action)) change = brokers(config, action, data);
  else if (['plantao','escala','cancelar-escala'].includes(action)) change = schedule(config, action, data);
  else if (action === 'ordem-banners') change = {banners: order(config.banners, data)};
  else if (['excluir-banner','visibilidade-banner'].includes(action)) {
    const row = config.banners.find(b => b.id === data.id);
    if (!row || row.versao !== data.versao) stale();
    if (action === 'excluir-banner') {
      removed = row.url;
      change = {banners: config.banners.filter(b => b.id !== row.id)};
    } else {
      if (typeof data.visivel !== 'boolean') reject(400, 'Escolha a visibilidade.');
      change = {banners: config.banners.map(b => b.id !== row.id ? b : {...b, visivel: data.visivel, versao: b.versao+1})};
    }
  } else reject(404, 'Rota indisponível.');
  await save(config, token, change);
  if (removed) await removeFile(removed,token);
  return json({ok:true});
}
