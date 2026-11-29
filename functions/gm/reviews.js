// Pagina `/gm/reviews` - fila "Revisar meu Soulmon": casca HTML SEM dados (mesmo molde de `/gm/soulmons`). Login Firebase (Google) e
// chamada a `/api/gm-reviews`; quem autoriza e o servidor. Cada linha mostra o sprite reclamado, a forma anterior e o depois, com os
// botoes de decisao (gerar previa com correcao opcional / aplicar a previa / esta tudo certo).

import { firebaseScripts, gmHeaders, gmNonce } from './_gmPage.js';

export async function onRequestGet({ env }) {
  const nonce = gmNonce();
  const cfg = { apiKey: env?.FIREBASE_API_KEY || '', authDomain: env?.FIREBASE_AUTH_DOMAIN || '', projectId: env?.FIREBASE_PROJECT_ID || '' };
  const cfgJson = JSON.stringify(cfg).replace(/</g, '\\u003c');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>GM · Revisões de Soulmon</title>
<style>body{font:14px system-ui;margin:16px;background:#14121c;color:#eee}button{padding:8px 14px}#g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:14px}
.c textarea{display:block;width:100%;box-sizing:border-box;margin:8px 0}.c button{margin:0 6px 6px 0}.c{background:#201c2e;border-radius:8px;padding:10px;word-break:break-word}.pair{display:flex;gap:8px;margin-top:8px}.pair figure{margin:0;flex:1;text-align:center;font-size:11px;opacity:.8}
.pair img{width:100%;aspect-ratio:1;object-fit:contain;background:repeating-conic-gradient(#0006 0 25%,#0003 0 50%) 0 0/16px 16px;border-radius:6px}.m{opacity:.75;font-size:12px;margin-top:4px}
.s{display:inline-block;padding:2px 8px;border-radius:99px;font-size:12px;background:#3a3350}.s.consertado{background:#1f5a3a}.s.sem-problema{background:#33506b}.s.falhou,.s.precisa-manual{background:#6b2d2d}</style></head><body>
<h1>Revisões de Soulmon</h1><label>Mostrar <select id="f"><option value="aguardando-equipe">em análise</option><option value="sem-problema">respondidos "tudo certo"</option><option value="">todos</option></select></label><div id="s">Carregando…</div><div id="g"></div><button id="more" hidden>Carregar mais</button>
${firebaseScripts(nonce)}
<script nonce="${nonce}">
const $=id=>document.getElementById(id);let cursor=null;
function txt(d,t){const p=document.createElement('div');p.className='m';p.textContent=t;d.appendChild(p);}
function fig(label,src){const f=document.createElement('figure');if(src){const im=document.createElement('img');im.src=src;im.loading='lazy';im.alt='';f.appendChild(im);}else{txt(f,'—');}const c=document.createElement('figcaption');c.textContent=label;f.appendChild(c);return f;}
function card(i){const d=document.createElement('div');d.className='c';const st=document.createElement('span');st.className='s '+i.status;st.textContent=i.status;d.appendChild(st);
const pair=document.createElement('div');pair.className='pair';pair.appendChild(fig('antes',i.beforeUrl));pair.appendChild(fig('forma anterior',i.referenceUrl));if(i.preview)pair.appendChild(fig('prévia (não aplicada)',i.preview.url));pair.appendChild(fig('depois',i.afterUrl));d.appendChild(pair);
txt(d,(i.soulmonId||i.formId)+' · '+(i.stage||'?')+' · '+(i.element||'?')+' · conta '+i.saveIdPrefix);
if(i.motivo)txt(d,'Motivo: '+i.motivo);if(i.note)txt(d,'Nota: '+i.note);
if(i.verdict)txt(d,'Claude: '+i.verdict.problema+' → '+i.verdict.acao+(i.verdict.detalhe?' — '+i.verdict.detalhe:'')+(i.method?' (feito por '+i.method+(i.chroma?', fundo '+i.chroma:'')+')':''));
if(i.detail)txt(d,'Detalhe: '+i.detail);
if(i.saveSync)txt(d,'Save: '+i.saveSync+(i.applied?' · aplicado no app':''));
txt(d,i.createdAt?new Date(i.createdAt).toLocaleString('pt-BR'):'');
d.dataset.status=i.status;d.hidden=!visivel(i.status);
const ins=document.createElement('textarea');ins.maxLength=300;ins.rows=2;ins.placeholder='Instrução extra (opcional, melhor em inglês). Ex.: tail behind the body';if(i.preview&&i.preview.instrucao)ins.value=i.preview.instrucao;d.appendChild(ins);
const botao=(rotulo,pergunta,corpo)=>{const b=document.createElement('button');b.textContent=rotulo;b.onclick=()=>decidir(d,pergunta,Object.assign({reportId:i.id},corpo()));d.appendChild(b);};
botao(i.preview?'Gerar outra prévia':'Gerar prévia com a forma anterior','Gerar uma prévia (custa uma imagem)? O jogador não vê.',()=>({action:'previa',instrucao:ins.value}));
if(i.preview)botao('Aplicar no jogador','Trocar o desenho do jogador por esta prévia?',()=>({action:'aplicar',previewUrl:i.preview.url}));
botao('Está tudo certo','Responder ao jogador que o desenho está certo?',()=>({action:'sem-problema'}));
return d;}
const visivel=s=>!$('f').value||$('f').value===s;
async function decidir(d,pergunta,corpo){if(!confirm(pergunta))return;d.querySelectorAll('button').forEach(b=>b.disabled=true);txt(d,'Processando… (pode levar até 2 minutos)');
let r=null;try{const t=await firebase.auth().currentUser.getIdToken();r=await fetch('/api/gm-reviews',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(corpo)});}catch(e){r=null;}
if(!r||!r.ok){let m='';try{m=(await r.json()).error||'';}catch(e){}txt(d,'Erro '+(r?r.status+' '+m:'de rede')+'. Recarregue a página.');return;}const j=await r.json();d.replaceWith(card(j.item));}
async function load(user){const t=await user.getIdToken();const r=await fetch('/api/gm-reviews'+(cursor?'?cursor='+encodeURIComponent(cursor):''),{headers:{Authorization:'Bearer '+t}});
if(r.status===403){$('s').textContent='Acesso negado.';return;}if(!r.ok){$('s').textContent='Erro '+r.status;return;}
const j=await r.json();$('s').textContent=(j.items.length||cursor)?'':'Nenhum pedido de revisão ainda.';j.items.forEach(i=>$('g').appendChild(card(i)));cursor=j.cursor;$('more').hidden=true;if(cursor)await load(user);}
const cfg=${cfgJson};
if(!cfg.apiKey){$('s').textContent='Firebase não configurado (FIREBASE_API_KEY / FIREBASE_AUTH_DOMAIN).';}else{
$('f').onchange=()=>document.querySelectorAll('.c').forEach(c=>c.hidden=!visivel(c.dataset.status));firebase.initializeApp(cfg);firebase.auth().onAuthStateChanged(u=>{if(u){load(u);$('more').onclick=()=>load(firebase.auth().currentUser);}else{$('s').innerHTML='';const b=document.createElement('button');b.textContent='Entrar com Google';b.onclick=()=>firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());$('s').appendChild(b);}});}
</script></body></html>`;
  return new Response(html, { headers: gmHeaders(nonce) });
}
