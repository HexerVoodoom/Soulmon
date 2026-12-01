// Arvores de evolucao: de onde vem o sprite de cada no. Usado pela landing, pela imprensa e por scripts/imprensa.mjs.
export const CAMINHOS = ['poder', 'harmonia', 'benevolencia'];
export const PRINCIPAL = { fogo: 'poder', fada: 'benevolencia', planta: 'harmonia', noturno: 'poder' };
export const TROCA = { 'fada-benevolencia-champion': 'mega', 'fada-benevolencia-mega': 'champion', 'fada-harmonia-ultimate': 'mega', 'fada-harmonia-mega': 'ultimate' };
/** Caminho do sprite sem sufixo de tamanho: no do caminho principal fica na raiz, os outros em ramos/. */
export const sprite = (lin, cm, fm) => `/sprites/${cm === PRINCIPAL[lin] ? `${lin}` : `ramos/${lin}-${cm}`}-${TROCA[`${lin}-${cm}-${fm}`] ?? fm}`;
