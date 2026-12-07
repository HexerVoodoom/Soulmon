// Página `/gm/falhas` — contas esperando a forma do cristal (`/api/gen-fail`, GET, só admin). Casca HTML SEM dados, mesmo molde de `/gm/reviews`.

import { firebaseScripts, gmHeaders, gmNonce } from './_gmPage.js';

export async function onRequestGet({ env }) {
  const nonce = gmNonce();
  const cfg = { apiKey: env?.FIREBASE_API_KEY || '', authDomain: env?.FIREBASE_AUTH_DOMAIN || '', projectId: env?.FIREBASE_PROJECT_ID || '' };
  const cfgJson = JSON.stringify(cfg).replace(/</g, '\u003c');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>GM · Falhas de geração</title>
<style>body{font:14px system-ui;margin:16px;background:#14121c;color:#eee}table{border-collapse:collapse;margin-top:14px;width:100%}td,th{padding:6px 10px;border-bottom:1px solid #3a3350;text-align:left}button{padding:8px 14px}</style></head><body>
<h1>Contas esperando forma</h1><div id="s">Carregando…</div><table id="t" hidden><thead><tr><th>Conta</th><th>Forma</th><th>Tipo</th><th>Falhas</th><th>Esperando</th><th>App</th></tr></thead><tbody id="b"></tbody></table>
${firebaseScripts(nonce)}
<script nonce="${nonce}">
const $=id=>document.getElementById(id);
const dur=ms=>{const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min';};
async function load(user){const t=await user.getIdToken();const r=await fetch('/api/gen-fail',{headers:{Authorization:'Bearer '+t}});
if(r.status===403){$('s').textContent='Acesso negado.';return;}if(!r.ok){$('s').textContent='Erro '+r.status;return;}
const j=await r.json();$('s').textContent=j.itens.length?(j.truncado?'Lista truncada (200).':''):'Nenhuma conta esperando.';$('b').textContent='';
j.itens.forEach(i=>{const tr=document.createElement('tr');[i.conta,i.forma,i.tipo,i.falhas,dur(i.esperaMs),i.versaoApp+' · '+i.plataforma].forEach(v=>{const td=document.createElement('td');td.textContent=String(v);tr.appendChild(td);});$('b').appendChild(tr);});
$('t').hidden=!j.itens.length;}
const cfg=${cfgJson};
if(!cfg.apiKey){$('s').textContent='Firebase não configurado (FIREBASE_API_KEY / FIREBASE_AUTH_DOMAIN).';}else{
firebase.initializeApp(cfg);firebase.auth().onAuthStateChanged(u=>{if(u){load(u);}else{$('s').innerHTML='';const b=document.createElement('button');b.textContent='Entrar com Google';b.onclick=()=>firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());$('s').appendChild(b);}});}
</script></body></html>`;
  return new Response(html, { headers: gmHeaders(nonce) });
}
