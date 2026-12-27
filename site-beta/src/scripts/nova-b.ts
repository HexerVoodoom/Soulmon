// Versão B: rolar até uma seção cumpre a tarefa dela; o aviso recebe o check, vira energia e o Soulmon evolui (regra em lib/evolucao.ts).
import { alcancadas } from '../lib/evolucao';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.querySelector<HTMLElement>('[data-nb]')!;
const img = raiz.querySelector<HTMLImageElement>('[data-nb-img]')!;
const aviso = document.querySelector<HTMLElement>('[data-nb-aviso]')!;
const texto = aviso.querySelector<HTMLElement>('[data-nb-tx]')!;
const formas = JSON.parse(raiz.dataset.formas!) as string[];
const tarefas = JSON.parse(raiz.dataset.tarefas!) as string[];
const secoes = (JSON.parse(raiz.dataset.secoes!) as string[]).map((id) => document.getElementById(id)!);
let alvo = 0; let feitas = 0; let correndo = false;

const espera = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, ms); });
const evoluir = (n: number) => { img.src = formas[n]; img.alt = raiz.dataset.alt!.replace('{n}', String(n + 1)); raiz.dataset.forma = String(n + 1); };

async function energia() {
  const de = aviso.getBoundingClientRect(); const para = raiz.getBoundingClientRect();
  const x0 = de.left + de.width / 2; const y0 = de.top + de.height / 2;
  const dx = para.left + para.width / 2 - x0; const dy = para.top + para.height / 2 - y0;
  aviso.classList.remove('vis');
  await Promise.all([-2, -1, 0, 1, 2].map(async (k) => {
    const c = new Image(); c.src = raiz.dataset.chama!; c.alt = ''; c.className = 'nb-energia';
    c.style.left = `${x0 - 14}px`; c.style.top = `${y0 - 18}px`;
    document.body.append(c);
    await c.animate([
      { transform: `translate(${k * 28}px, 0) scale(.6)`, opacity: 0 },
      { transform: `translate(${k * 28}px, 12px) scale(1.2)`, opacity: 1, offset: 0.25 },
      { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0.9 },
    ], { duration: 750, delay: (k + 2) * 50, easing: 'ease-in', fill: 'both' }).finished;
    c.remove();
  }));
}

async function cumprir(n: number) {
  aviso.classList.remove('ok'); texto.textContent = tarefas[n]; aviso.classList.add('vis');
  await espera(700);
  aviso.classList.add('ok');
  await espera(600);
  if (!reduzido) { await energia(); raiz.classList.add('evoluindo'); await espera(250); }
  evoluir(n + 1); texto.textContent = raiz.dataset.feita!; // role=status: o leitor de tela anuncia a evolução
  await espera(600);
  raiz.classList.remove('evoluindo'); aviso.classList.remove('vis');
  await espera(250);
}

async function fila() {
  if (correndo) return;
  correndo = true;
  while (feitas < alvo) { await cumprir(feitas); feitas += 1; }
  correndo = false;
}

const avaliar = () => { alvo = alcancadas(secoes.map((s) => s.getBoundingClientRect().top), innerHeight * 0.55, alvo); void fila(); };
formas.slice(1).forEach((s) => { new Image().src = s; });
addEventListener('scroll', avaliar, { passive: true });
avaliar();

// Barra do topo ganha fundo depois do hero; o botão fixo cede o lugar ao botão grande do fecho.
const topo = document.querySelector('[data-topo]')!; const cta = document.querySelector<HTMLElement>('[data-nb-cta]')!;
new IntersectionObserver(([x]) => topo.classList.toggle('rolada', x.intersectionRatio < 0.6), { threshold: [0, 0.6, 1] }).observe(document.querySelector('.hero')!);
new IntersectionObserver(([x]) => { cta.hidden = x.isIntersecting; }).observe(document.querySelector('[data-nb-cta-final]')!);
