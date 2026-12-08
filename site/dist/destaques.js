export const originais = [
  {id:'abertura',titulo:'A saúde ao\nalcance de\ntodos',texto:'+ 300 clínicas, laboratórios e hospitais\npreparados para te atender!',descricao:'Mulher sorrindo ao ar livre',acoes:[{rotulo:'Quero cotar',url:'/simule-seu-plano/'}]},
  {id:'programas',titulo:'Conheça nossos programas exclusivos',texto:'',descricao:'Programas Quallity +Gestar e Quallity +Lev',acoes:[{rotulo:'Quallity +Gestar',url:'/programas/mais-gestar/'},{rotulo:'Quallity +Lev',url:'/programas/mais-lev/'}]}
];
const documentosMigrados = {
  "2025-02-demonstracoes-financeiras-completa-quallity-2024.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2024.pdf",
  "2024-04-demonstracoes_financeiras_completa_-_quallity_0804_assinado.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2023.pdf",
  "2023-04-reajustes.pdf": "/assets/documentos/reajustes/plano-ambulatorial-2023.pdf",
  "2022-04-demonstracoes-financeiras-completa-quallity-2017.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2017.pdf",
  "2023-08-demonstracoes-financeiras-quallity-2019.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2019.pdf",
  "2024-01-politica-de-integridade-e-anticorrupcao-19-1.pdf": "/assets/documentos/compliance/politica-de-integridade-e-anticorrupcao.pdf",
  "2022-11-programa_de_integridade.pdf": "/programa-de-integridade/",
  "2021-08-manual-de-orientacao-para-contratacao-de-plano-de-saude.pdf": "/assets/documentos/manuais/manual-de-contratacao.pdf",
  "2022-04-demonstracoes-financeiras-completa-quallity-2021.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2021.pdf",
  "2026-09-arquivo-sitio-grupos-de-coparticipacao-quallity-pro-saude-versao-01-09-2026.pdf": "/assets/documentos/coparticipacao/guia-2026-09.pdf",
  "2023-04-reajustes-1.pdf": "/assets/documentos/reajustes/plano-hospitalar-2023.pdf",
  "2026-05-codigo-de-etica-e-conduta-quallity-2025.pdf": "/assets/documentos/compliance/codigo-de-etica-e-conduta-para-colaboradores.pdf",
  "2026-03-demonstracoes_financeiras_completa_-_quallity_assinado_assinado.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2025.pdf",
  "2022-04-demonstracoes-financeiras-completa-quallity-2020.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2020.pdf",
  "2024-06-reajuste-plano-ambulatorial-e-hospitalar-05-2024-a-04-2025-1.pdf": "/assets/documentos/reajustes/plano-ambulatorial-e-hospitalar-2024.pdf",
  "2023-04-demonstracoes_financeiras_completas_quallity29_doc_assinado.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2022.pdf",
  "2026-04-reajustes-1.pdf": "/assets/documentos/reajustes/plano-ambulatorial-e-hospitalar-2026.pdf",
  "2025-03-reajustes.pdf": "/assets/documentos/reajustes/plano-ambulatorial-e-hospitalar-2025.pdf",
  "2023-09-quallity_saude_assistencia_medica_ambulatorial_ltda_ass_assinado2018.pdf": "/assets/documentos/demonstracoes-financeiras/demonstracoes-financeiras-2018.pdf"
};
function antigo(host) {
  return /^(?:www\.)?quallityprosaude\.com\.br\.*$/i.test(host);
}
export function linkBanner(raw) {
  if(typeof raw!=='string' || raw.length>1000 || /[\s\\\x00-\x1f]/.test(raw))return false;
  if(raw.startsWith('/') && !raw.startsWith('//'))return true;
  try {
    const u=new URL(raw);
    return /^https:\/\//i.test(raw) && u.protocol==='https:' && !u.username && !u.password && !antigo(u.hostname);
  } catch {return false;}
}
// Resolve campaigns saved before the institutional pages were moved.
export function destinoPublicado(raw) {
  if(linkBanner(raw))return raw;
  let u;
  try {u=new URL(raw);} catch {return null;}
  if(!antigo(u.hostname) || !['http:','https:'].includes(u.protocol))return null;
  const path=u.pathname.replace(/\/?$/,'/');
  if(path==='/'){
    return {'#questionarioans':'/questionario-ans/','#trabalhe-aqui':'/trabalhe-conosco/candidatura/','#segunda-via-boleto':'/area-do-beneficiario/'}[u.hash] || '/';
  }
  const aliases={'/politica-cookie/':'/politica-de-cookies/','/contato/':'/contatos/','/canal-de-denuncia/':'/compliance/registro/','/noticias/a-telemedicina-chegou-na-quallity/':'/telemedicina/'};
  if(aliases[path])return aliases[path];
  if(/^\/(?:nossa-historia|cancelamento|coparticipacao|idss-202[0-5]|reajustes|manuais|politica-de-cookies|politica-de-privacidade|programa-de-integridade|simule-seu-plano|compliance)\/$/.test(path))return path;
  const pdf=u.pathname.match(/^\/wp-content\/uploads\/(\d{4})\/(\d{2})\/([\w-]+\.pdf)$/i);
  if(pdf)return documentosMigrados[pdf.slice(1).join('-')] || null;
  return null;
}
export function nomeBanner(b){
  if(b.destino || b.somenteImagem)return b.descricao || (linkBanner(b.destino) && !b.destino.startsWith('/')?'Campanha em '+new URL(b.destino).hostname:'Campanha Quallity');
  return b.titulo.replace(/\n/g,' ');
}
export function arteDoBanner(b){
  return b.url || (b.id==='programas'?'/assets/portal/lev-hero.webp':'/assets/photos/abertura.webp');
}
function escapeHero(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function lines(s){return escapeHero(s).replace(/\n/g,'<br>');}
function heroImg(path,alt,cls,priority,sizes='(max-width:52rem) 100vw, 61vw'){
  const attrs=path.startsWith('/assets/')?' sizes="'+sizes+'" srcset="'+[480,960,1600,2560].map(w=>path.replace('/assets/','/assets/responsivas/').replace('.webp','-'+w+'.webp')+' '+w+'w').join(', ')+'"':'';
  return '<img class="'+cls+'" src="'+escapeHero(path)+'" alt="'+escapeHero(alt)+'"'+attrs+(priority?' fetchpriority="high"':' loading="lazy"')+' decoding="async">';
}
export function renderHero(items,alternate=false){
  if(!items.length)return '<h1 class="sr-only" id="hero-title">Quallity Pró Saúde</h1>';
  const active=alternate && items.length>1?1:0;
  const slides=items.map((b,i)=>{
    const promo=b.id==='programas', selected=i===active, custom=b.url;
    const attr=selected?'':' inert';
    if(b.destino || b.somenteImagem){
      const destino=destinoPublicado(b.destino);
      const external=destino && !destino.startsWith('/');
      const label=escapeHero(nomeBanner(b)+(external?' (abre em nova aba)':''));
      const img=heroImg(arteDoBanner(b),destino?'':nomeBanner(b),'banner-campaign-art',selected,'(max-width:90rem) 100vw, 90rem');
      if(!destino)return '<div class="hero-slide image-slide"'+attr+'>'+img+'</div>';
      return '<a class="hero-slide image-slide" href="'+escapeHero(destino)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+' aria-label="'+label+'" draggable="false"'+attr+'>'+img+'</a>';
    }
    const heading=i===0?'h1':'h2';
    const title='<'+heading+(i===0?' id="hero-title"':'')+'>'+lines(b.titulo)+'</'+heading+'>';
    const desc=b.texto?'<p>'+lines(b.texto).replace(/^\+ 300\b/,'<strong>+ 300</strong>')+'</p>':'';
    const links=b.acoes.map(a=>({...a,url:destinoPublicado(a.url)})).filter(a=>a.url).map(a=>'<a class="pill '+(promo?'light':'primary')+'" href="'+escapeHero(a.url)+'">'+escapeHero(a.rotulo)+'</a>').join(' ');
    if(promo){
      const art=custom?heroImg(custom,b.descricao,'managed-banner',selected):'<div class="promo-faces">'+heroImg('/assets/portal/gestar-hero.webp',b.descricao,'',selected)+heroImg('/assets/portal/lev-hero.webp','','',false)+'</div>';
      return '<div class="hero-slide promo-panel'+(custom?' has-managed-banner':'')+'"'+attr+'>'+art+'<div class="promo-content">'+title+desc+'<div class="promo-actions">'+links+'</div></div></div>';
    }
    const art=custom?heroImg(custom,b.descricao,'managed-banner',selected):'<div class="hero-reflexo" aria-hidden="true">'+heroImg('/assets/photos/abertura.webp','','folhagem',false)+'</div>'+heroImg('/assets/photos/abertura.webp',b.descricao,'hero-portrait',selected);
    return '<div class="hero-slide hero-intro"'+attr+'><div class="hero-body">'+title+desc+'<div class="banner-links">'+links+'</div></div><div class="hero-panorama'+(custom?' has-managed-banner':'')+'">'+art+'</div></div>';
  }).join('');
  const dots=items.length<2?'':'<div class="hero-switch">'+items.map((b,i)=>'<button type="button" data-hero="'+i+'" aria-label="Ver '+escapeHero(nomeBanner(b))+'" aria-pressed="'+(i===active)+'"></button>').join('')+'</div>';
  const heading=(items[0].destino || items[0].somenteImagem)?'<h1 class="sr-only" id="hero-title">Quallity Pró Saúde</h1>':'';
  return heading+'<section class="hero" data-managed aria-roledescription="carrossel" aria-label="Destaques da Quallity">'+slides+dots+'</section>';
}
