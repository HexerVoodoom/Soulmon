#!/usr/bin/env python3
"""Gera src/utils/elementCores.data.ts: as cores do ÍCONE de cada elemento, separadas em EXTERNAS (metade dos pixels
mais perto da borda da silhueta) e INTERNAS (o miolo). É a fonte das cores do especial (rastro, fios, faíscas, clarão,
aura). Cada cor é um pixel REAL do ícone (medoide do grupo), escolhida por peso x saturação, nunca a média.
  python scripts/element-cores.py
Fora da conta: transparente, contorno quase-preto e brilho quase-branco."""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'src/assets/soulmon/elementos')
OUT = os.path.join(ROOT, 'src/utils/elementCores.data.ts')

def lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    f = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(f > 216 / 24389, np.cbrt(f), (24389 / 27 * f + 16) / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], axis=1)

def cores(rgb, k=5):
    """Até 2 cores de um conjunto de pixels: k-means em Lab, ordenado por peso x (croma + 8)."""
    X = lab(rgb)
    C = [X[np.argmax(np.hypot(X[:, 1], X[:, 2]))]]
    for _ in range(k - 1):
        C.append(X[np.argmax(np.min([((X - c) ** 2).sum(1) for c in C], axis=0))])
    C = np.array(C)
    for _ in range(20):
        a = ((X[:, None] - C[None]) ** 2).sum(2).argmin(1)
        C = np.array([X[a == j].mean(0) if (a == j).any() else C[j] for j in range(len(C))])
    grupos = []
    for j in range(len(C)):
        n = (a == j).sum()
        if not n: continue
        i = np.where(a == j)[0][((X[a == j] - C[j]) ** 2).sum(1).argmin()]  # medoide
        chroma = np.hypot(C[j][1], C[j][2])
        grupos.append((n / len(X) * (chroma + 8), n / len(X), C[j], '#%02x%02x%02x' % tuple(int(v) for v in rgb[i])))
    grupos.sort(key=lambda g: -g[0])
    um = grupos[0]
    dois = next((g[3] for g in grupos[1:] if g[1] >= 0.15 and g[0] >= um[0] * 0.3 and np.linalg.norm(g[2] - um[2]) > 25), '')
    return um[3], dois

def extrair(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    rgb, opaco = im[..., :3], im[..., 3] >= 128
    dist = ndi.distance_transform_edt(np.pad(opaco, 1))[1:-1, 1:-1]
    keep = opaco & (rgb.max(2) >= 55) & (rgb.min(2) <= 225)
    if keep.sum() < 40: keep = opaco
    corte = np.median(dist[keep])
    fora, dentro = keep & (dist <= corte), keep & (dist > corte)
    if dentro.sum() < 20: dentro = keep
    return (*cores(rgb[fora]), *cores(rgb[dentro]))

# Curadoria: onde a saturação elege um enfeite em vez da cor que se vê (neutro = orbe prateada, suporte de bronze pequeno).
FIXAS = {'neutro': ('#a0aaba', '#662a22', '#78849c', '')}

def main():
    linhas = ['// GERADO por scripts/element-cores.py - nao edite a mao. Rode o script quando entrar ícone novo.',
              '// Cores do ícone de cada elemento: [externa, externa 2, interna, interna 2] (\'\' = o ícone não tem segunda cor).',
              'export const ELEMENT_CORES: Readonly<Record<string, readonly [string, string, string, string]>> = {']
    arquivos = sorted(glob.glob(os.path.join(SRC, 'el-*.png')))
    for p in arquivos:
        i = os.path.basename(p)[3:-4]
        linhas.append('  %s: [%s],' % (i, ', '.join("'%s'" % c for c in (FIXAS.get(i) or extrair(p)))))
    open(OUT, 'w', newline='\n', encoding='utf-8').write('\n'.join(linhas + ['};']) + '\n')
    print(len(arquivos), 'icones ->', OUT)

main()
