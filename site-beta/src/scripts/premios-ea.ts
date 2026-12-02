// Prêmios do early access: tocar num prêmio abre a arte grande num <dialog> nativo (Esc, foco preso e devolvido ao botão).
// Fecha no ✕, tocando fora ou com Esc. Sem JS o cartão continua mostrando arte, nome, marco e texto.
const d = document.querySelector<HTMLDialogElement>('[data-ea-modal]');
if (d) {
  const q = <T extends HTMLElement>(s: string) => d.querySelector<T>(s)!;
  const img = q<HTMLImageElement>('[data-ea-img]'); const chama = q('[data-ea-chama]'); const arte = q('[data-ea-arte]');
  document.querySelectorAll<HTMLButtonElement>('[data-ea]').forEach((bt) => bt.addEventListener('click', () => {
    const { nome = '', marco = '', tx = '', img: src = '', w = '', h = '', chama: ch = '' } = bt.dataset;
    img.src = src; img.alt = nome; img.width = Number(w); img.height = Number(h);
    arte.style.setProperty('--ea-w', `${w}px`); arte.dataset.forma = bt.dataset.premio ?? '';
    chama.hidden = !ch; chama.style.setProperty('--chama', ch ? `url(${ch})` : 'none');
    q('[data-ea-nome]').textContent = nome; q('[data-ea-marco]').textContent = marco; q('[data-ea-tx]').textContent = tx;
    d.showModal(); q('[data-ea-nome]').focus();
  }));
  q('[data-ea-fechar]').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // clique no fundo (backdrop)
}
