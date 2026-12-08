// Reutiliza o receptor institucional para que cada envio chegue à equipe que já atende o canal.
const origemInstitucional = 'https://www.quallityprosaude.com.br';
const camposInstitucionais = {
  contato: ['perfil','carteirinha','nome','email','telefone','cidade_estado','mensagem'],
  candidatura: ['nome','email','telefone','cidade_estado','area','curriculo'],
  denuncia: ['retorno','nome','email','telefone','cidade','denuncia'],
  'questionario-ans': Array.from({length:10},(_,i)=>'pergunta'+(i+1))
};
const acoesInstitucionais = {contato:'send_contato',candidatura:'send_trabalhe',denuncia:'send_denuncia','questionario-ans':'send_questionario_ans'};
const perfisContato = ['Sou cliente beneficiário','Sou cliente empresa','Sou corretor','Sou credenciado','Nenhuma das anteriores'];
const maxArquivo = 4 * 1024 * 1024;
const responderFormulario = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function dadosRecebidos(req, max) {
  if (!req.body || Number(req.headers.get('content-length'))>max) return null;
  const chunks=[],reader=req.body.getReader();
  let size=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>max){await reader.cancel();return null;}
    chunks.push(value);
  }
  return new Response(new Blob(chunks),{headers:{'content-type':req.headers.get('content-type')}}).formData();
}
function validarFormulario(tipo, dados){
  const tem = chave=>typeof dados.get(chave)==='string' && !!dados.get(chave).trim();
  if(tipo==='questionario-ans'){
    for(let i=1;i<=8;i++){
      const opcoes=i===1 || i===7 || i===8 ? ['Sim','Não']:['1','2','3','4','5','NS'];
      if(tem('pergunta'+i)&&!opcoes.includes(dados.get('pergunta'+i)))return false;
    }
    return tem('pergunta9') && tem('pergunta10');
  }
  const emailValido=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.get('email')||'');
  if(tipo==='denuncia'){
    if(dados.get('retorno')==='Não'){
      for(const key of ['nome','email','telefone','cidade'])dados.delete(key);
      return tem('denuncia');
    }
    return dados.get('retorno')==='Sim' && tem('denuncia') && (emailValido || tem('telefone'));
  }
  if(!['nome','telefone','cidade_estado'].every(tem) || !emailValido)return false;
  if(tipo==='candidatura')return tem('area') && dados.has('curriculo');
  if(!perfisContato.includes(dados.get('perfil')))return false;
  if(![perfisContato[0],perfisContato[1],perfisContato[3]].includes(dados.get('perfil')))dados.delete('carteirinha');
  return tem('mensagem');
}
export async function receberFormulario(req, enviar=fetch, controlar=async()=>true) {
  const tipo=new URL(req.url).pathname.split('/').pop();
  if(!Object.hasOwn(camposInstitucionais,tipo))return responderFormulario({erro:'Formulário não encontrado.'},404);
  if(req.method!=='POST')return responderFormulario({erro:'Utilize o formulário do portal.'},405);
  if(req.headers.get('origin')!==new URL(req.url).origin)return responderFormulario({erro:'Abra o formulário no portal.'},403);
  if(!/^multipart\/form-data;|^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type')||''))return responderFormulario({erro:'Formato de envio inválido.'},415);
  if(!await controlar())return responderFormulario({erro:'Aguarde antes de enviar novamente.'},429);
  let dados;
  try {
    const original=await dadosRecebidos(req,tipo==='candidatura'?maxArquivo+64000:64000);
    if(!original)return responderFormulario({erro:'O envio excedeu o limite de tamanho.'},413);
    dados=new FormData();
    for(const key of camposInstitucionais[tipo]){
      const value=original.get(key);
      if(key==='curriculo'){
        if(!value || !value.size || value.size>maxArquivo || typeof value.slice!=='function' || await value.slice(0,5).text()!=='%PDF-')return responderFormulario({erro:'Selecione um currículo em PDF com até 4 MB.'},400);
        dados.set(key,value,'curriculo.pdf');
      }else if(typeof value==='string' && value.trim()){
        if(value.length>10000)return responderFormulario({erro:'Um dos campos excedeu o limite de caracteres.'},400);
        dados.set(key,value.trim());
      }
    }
    if(!validarFormulario(tipo,dados))return responderFormulario({erro:'Revise os campos e o meio de contato, quando solicitado.'},400);
  }catch{return responderFormulario({erro:'Não foi possível ler os campos enviados.'},400);}
  try{
    const options={redirect:'error',signal:AbortSignal.timeout(15000)};
    const config=await enviar(origemInstitucional+'/?js_global=1',{...options,cache:'no-store'});
    const nonce=config.ok && (await config.text()).match(/\bapp_nonce\s*:\s*['"]([a-zA-Z0-9]+)['"]/);
    if(!nonce)throw Error('Canal indisponível');
    dados.set('app_nonce',nonce[1]);dados.set('action',acoesInstitucionais[tipo]);
    const upstream=await enviar(origemInstitucional+'/wp-admin/admin-ajax.php',{method:'POST',body:tipo==='candidatura'?dados:new URLSearchParams(dados),...options});
    if(!upstream.ok)throw Error('Receptor indisponível');
    const result=await upstream.json();
    if(result.status==='error')return responderFormulario({erro:'O canal recusou o envio. Revise os campos ou tente mais tarde.'},422);
    if(!['success','ok','sucesso',true].includes(result.status) || !Array.isArray(result.messages) || !result.messages.length)throw Error('Sem confirmação');
    return responderFormulario({recebido:true});
  }catch{return responderFormulario({erro:'Não foi possível confirmar o recebimento pelo canal institucional. Suas respostas continuam no formulário.'},502);}
}
