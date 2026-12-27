#!/usr/bin/env python3
"""Recolore a arte do golpe (assets/soulmon/fx-ataque) pela paleta do ÍCONE do elemento (dono, 22/12/2026).
Só troca matiz/croma em Lab: forma, luminosidade e alfa ficam. A lista é curadoria a olho (orbe e aura ao lado do ícone).
corte_feerica saiu da lista: a arte de 25/12/2026 (A-01) já nasceu dourada.
  python scripts/fx-recolor.py
Fonte = o arquivo canônico. O manifesto guarda (blob original, sha da saída): rodar de novo não muda nada; se a paleta ou
o algoritmo mudarem, refaz a partir do blob original no git; se alguém trocar a arte, a arte nova vira o original."""
import glob, hashlib, io, json, os, re, subprocess
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FX = os.path.join(ROOT, 'src/assets/soulmon/fx-ataque')
MAN = os.path.join(ROOT, 'scripts/fx-recolor.manifest.json')
VERSAO = 1
ALVOS = """aceleracao ariete arsenal artificio assassinio asteroide brado cadencia carnificina ceifa correnteza
cronomancia devorador dissonancia duelista_temporal entropia espectro fogo_feiticeiro fogo_infernal fogo_negro frenesi fungo
genesis gigante_estelar heresia impeto jugo julgamento lamina_oculta leveza magnetar ocaso ossuario pacto praga pulsar
reflexo requiem ruina serrilha solo_profano sussurro terror tormento trovao_negro vitalidade""".split()

def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
W = np.array([0.95047, 1.0, 1.08883])

def para_lab(rgb):
    f = lin(rgb) @ M.T / W
    f = np.where(f > 216 / 24389, np.cbrt(f), (24389 / 27 * f + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def para_rgb(L, a, b):
    fy = (L + 16) / 116
    f = np.stack([fy + a / 500, fy, fy - b / 200], -1)
    xyz = np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) * 27 / 24389) * W
    c = np.clip(xyz @ np.linalg.inv(M).T, 0, 1)
    return np.round(255 * np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)).astype(np.uint8)

def recolorir(dados, paleta):
    e1, e2, i1, i2 = paleta
    # sombra -> externa; meio -> externa 2; claro -> interna(s). O quase branco fica quase branco (o núcleo do golpe).
    alvo = [e1, e2 or e1, i1, i2 or i1]
    lab = para_lab(np.array([[int(h[k:k + 2], 16) for k in (1, 3, 5)] for h in alvo], float))
    im = np.array(Image.open(io.BytesIO(dados)).convert('RGBA'))
    src = para_lab(im[..., :3].astype(float))
    L, croma = src[..., 0], np.hypot(src[..., 1], src[..., 2])
    nos = [20, 48, 68, 86]
    ta, tb = np.interp(L, nos, lab[:, 1]), np.interp(L, nos, lab[:, 2])
    tc = np.hypot(ta, tb)
    # cor de ícone escura tem pouco croma: mantém a vivacidade do original no matiz novo (cor neutra continua neutra)
    c = np.where(tc > 12, np.maximum(tc, croma * 0.85), tc) * np.clip((100 - L) / 22, 0, 1)
    k = c / np.maximum(tc, 1e-6)
    im[..., :3] = np.where(im[..., 3:] > 0, para_rgb(L, ta * k, tb * k), im[..., :3])
    out = io.BytesIO()
    Image.fromarray(im, 'RGBA').save(out, 'PNG', optimize=True)
    return out.getvalue()

blob = lambda d: hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest()

def main():
    cores = {m[1]: re.findall(r"'([^']*)'", m[2]) for m in re.finditer(
        r"^  (\w+): \[(.*)\],$", open(os.path.join(ROOT, 'src/utils/elementCores.data.ts'), encoding='utf8').read(), re.M)}
    man = json.load(open(MAN, encoding='utf8')) if os.path.exists(MAN) else {}
    n = 0
    for el in ALVOS:
        arquivos = sorted(glob.glob(os.path.join(FX, f'fx-{el}-*.png')))
        assert arquivos, el
        for p in arquivos:
            nome, chave = os.path.basename(p), f'{VERSAO}:{",".join(cores[el])}'
            atual = open(p, 'rb').read()
            r = man.get(nome)
            if r and r['saida'] == blob(atual):
                if r['chave'] == chave: continue
                orig = subprocess.check_output(['git', '-C', ROOT, 'cat-file', 'blob', r['original']])
            else:
                orig = atual
            novo = recolorir(orig, cores[el])
            open(p, 'wb').write(novo)
            man[nome] = {'original': blob(orig), 'saida': blob(novo), 'chave': chave}
            n += 1
    open(MAN, 'w', newline='\n', encoding='utf8').write(json.dumps(man, indent=0, sort_keys=True) + '\n')
    print(n, 'arquivos recoloridos;', len(ALVOS), 'elementos')

main()
