// Login com Google do desktop, feito no NAVEGADOR DO SISTEMA.
//
// Por que existe: o Google recusa login dentro de janela embutida (Electron),
// então "Continuar com Google" nunca funcionou aqui. O caminho que o Google
// aceita para app de computador é abrir o navegador de verdade, deixar a pessoa
// escolher a conta lá e receber o resultado numa porta local (RFC 8252).
//
// Fluxo:
//   1. sobe um servidor em 127.0.0.1 numa porta livre e gera um `state` aleatório;
//   2. abre `<app>/desktop-login?port=…&state=…` no navegador (página do app web);
//   3. a página faz o login Google e devolve o idToken para `http://127.0.0.1:porta/#state=…&idToken=…`;
//   4. a página local lê o fragmento e o POSTa em `/token` (assim o token não vai em URL nem em log);
//   5. o `state` confere → a promessa resolve com `{ idToken }`; o servidor fecha.
//
// Segurança: só 127.0.0.1, `state` de uso único, Host e Origin conferidos
// (defesa contra DNS rebinding e página alheia), corpo pequeno, 3 min de prazo,
// um login por vez. Em arquivo próprio e com dependências injetadas porque
// `main.js` não é importável em teste (mesmo motivo de `navigationPolicy.js`).

const TEMPO_MAXIMO_MS = 3 * 60 * 1000;
const LIMITE_CORPO = 16 * 1024;
const LIMITE_TOKEN = 8 * 1024;

const PAGINA = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soulmon</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b2a2c;color:#e8f6f3;font:16px system-ui,sans-serif}p{max-width:22rem;text-align:center;line-height:1.5}</style></head>
<body><p id="m">…</p><script>
(function () {
  var q = new URLSearchParams(location.hash.slice(1));
  var m = document.getElementById('m');
  var pt = /^pt/i.test(navigator.language);
  history.replaceState(null, '', '/');
  fetch('/token', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ state: q.get('state'), idToken: q.get('idToken') }) })
    .then(function (r) { m.textContent = r.ok
      ? (pt ? 'Pronto! Pode voltar para o Soulmon.' : 'Done! You can go back to Soulmon.')
      : (pt ? 'Não deu certo. Tente de novo pelo Soulmon.' : 'That did not work. Try again from Soulmon.'); })
    .catch(function () { m.textContent = pt ? 'Não deu certo. Tente de novo pelo Soulmon.' : 'That did not work. Try again from Soulmon.'; });
})();
</script></body></html>`;

/** @param {unknown} t */
function pareceIdToken(t) {
  return typeof t === 'string' && t.length > 20 && t.length <= LIMITE_TOKEN && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(t);
}

/**
 * @param {{
 *   http: { createServer(h: (req: any, res: any) => void): any },
 *   randomBytes(n: number): { toString(enc: string): string },
 *   timingSafeEqual(a: any, b: any): boolean,
 *   abrir(url: string): unknown,
 *   appUrl: string,
 *   timeoutMs?: number,
 *   agendar?: typeof setTimeout,
 *   cancelar?: typeof clearTimeout,
 * }} dep
 */
function criarLoginGoogle(dep) {
  const { http, randomBytes, timingSafeEqual, abrir } = dep;
  const base = dep.appUrl.replace(/\/+$/, '');
  const prazo = dep.timeoutMs ?? TEMPO_MAXIMO_MS;
  const agendar = dep.agendar ?? setTimeout;
  const cancelar = dep.cancelar ?? clearTimeout;
  /** @type {null | ((motivo: string) => void)} */
  let encerrarAtual = null;

  /** @param {string} a @param {unknown} b */
  const mesmoState = (a, b) => {
    if (typeof b !== 'string' || b.length !== a.length) return false;
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  };

  /** @returns {Promise<{ idToken: string } | { error: string }>} */
  function iniciar() {
    if (encerrarAtual) encerrarAtual('substituido');
    const state = randomBytes(16).toString('hex');
    return new Promise((resolve) => {
      let porta = 0;
      let terminou = false;
      /** @type {any} */
      let timer = null;
      /** @type {any} */
      let servidor = null;

      /** @param {{ idToken: string } | { error: string }} resultado */
      const terminar = (resultado) => {
        if (terminou) return;
        terminou = true;
        if (timer) cancelar(timer);
        if (encerrarAtual === sair) encerrarAtual = null;
        try { servidor?.close(); servidor?.closeAllConnections?.(); } catch { /* já fechado */ }
        resolve(resultado);
      };
      /** @param {string} motivo */
      const sair = (motivo) => terminar({ error: motivo });
      encerrarAtual = sair;

      /** @param {any} req */
      const hostOk = (req) => req.headers && req.headers.host === `127.0.0.1:${porta}`;

      servidor = http.createServer((/** @type {any} */ req, /** @type {any} */ res) => {
        const negar = (/** @type {number} */ codigo) => { res.writeHead(codigo, { 'content-type': 'text/plain' }); res.end(); };
        if (!hostOk(req)) return negar(403);
        if (req.method === 'GET' && req.url === '/') {
          res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
          res.end(PAGINA);
          return;
        }
        if (req.method === 'POST' && req.url === '/token') {
          if (req.headers.origin !== `http://127.0.0.1:${porta}`) return negar(403);
          let corpo = '';
          let estourou = false;
          req.on('data', (/** @type {any} */ parte) => {
            corpo += parte;
            if (corpo.length > LIMITE_CORPO) { estourou = true; negar(413); req.destroy?.(); }
          });
          req.on('end', () => {
            if (estourou) return;
            let dados;
            try { dados = JSON.parse(corpo); } catch { return negar(400); }
            if (!mesmoState(state, dados?.state)) return negar(403);
            if (!pareceIdToken(dados?.idToken)) return negar(400);
            res.writeHead(200, { 'content-type': 'application/json' });
            res.end('{}', () => terminar({ idToken: dados.idToken }));
          });
          return;
        }
        negar(404);
      });

      servidor.on('error', () => terminar({ error: 'porta' }));
      servidor.listen(0, '127.0.0.1', () => {
        porta = servidor.address().port;
        timer = agendar(() => terminar({ error: 'timeout' }), prazo);
        try {
          Promise.resolve(abrir(`${base}/desktop-login?port=${porta}&state=${state}`)).catch(() => terminar({ error: 'navegador' }));
        } catch {
          terminar({ error: 'navegador' });
        }
      });
    });
  }

  return { iniciar };
}

module.exports = { criarLoginGoogle, PAGINA, TEMPO_MAXIMO_MS };
