#!/usr/bin/env python3
# Gera a arte PROVISORIA das molduras redondas (medalhao) a partir das cores da arte antiga de cada moldura.
# Saida: src/assets/soulmon/molduras-redondas/<id>.png (256x256, abertura circular de 176 px centrada).
# A arte final (P6) SOBRESCREVE os mesmos arquivos; nao rode este script depois disso (ele nao sobrescreve sem --force).
import colorsys, math, re, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src/assets/soulmon/molduras'
OUT = ROOT / 'src/assets/soulmon/molduras-redondas'
C, S = 256, 4


def tema(path):
    """As duas cores mais presentes e distintas (em matiz) da arte antiga."""
    im = Image.open(path).convert('RGBA').resize((96, 96), Image.NEAREST)
    pesos = {}
    for r, g, b, a in im.getdata():
        if a < 200:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if v < 0.25:
            continue
        k = (r // 32 * 32 + 16, g // 32 * 32 + 16, b // 32 * 32 + 16)
        pesos[k] = pesos.get(k, 0) + 0.3 + s
    ordem = sorted(pesos, key=pesos.get, reverse=True) or [(160, 110, 70)]
    a = ordem[0]
    hue = lambda c: colorsys.rgb_to_hsv(*(x / 255 for x in c))[0]
    longe = [c for c in ordem[1:] if min(abs(hue(c) - hue(a)), 1 - abs(hue(c) - hue(a))) > 0.08]
    b = (longe or ordem[1:] or [(240, 200, 120)])[0]
    return a, b


def cores_do_catalogo():
    """Molduras de rank/loja/conquista/evento: as cores declaradas no catalogo (`utils/frames.ts` > look)."""
    ts = (ROOT / 'src/utils/frames.ts').read_text(encoding='utf-8')
    hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    out = {}
    for m in re.finditer(r"id: '([a-z-]+)'.*?ring: '(#[0-9A-Fa-f]{6})'(?:, accent: '(#[0-9A-Fa-f]{6})')?", ts):
        ring = hexa(m.group(2))
        out[m.group(1)] = (ring, hexa(m.group(3)) if m.group(3) else tuple(min(255, int(x * 1.35)) for x in ring))
    return out


def tom(c, f):
    return tuple(min(255, int(x * f)) for x in c) + (255,)


def medalhao(base, acento, placa):
    im = Image.new('RGBA', (C * S, C * S))
    d = ImageDraw.Draw(im)
    m = C / 2

    def disco(r, cor):
        d.ellipse([(m - r) * S, (m - r) * S, (m + r) * S, (m + r) * S], fill=cor)

    for r, cor in [(123, tom(base, 0.22)), (120, tom(base, 0.72)), (115, tom(base, 1.0)), (108, tom(base, 1.22)),
                   (102, tom(base, 0.85)), (97, tom(base, 0.4)), (94, tom(acento, 1.15)), (91, tom(acento, 0.55))]:
        disco(r, cor)
    disco(88, (0, 0, 0, 0))
    for k in range(8):
        t = k * math.pi / 4 + math.pi / 8
        x, y = m + math.cos(t) * 107, m + math.sin(t) * 107
        for r, cor in [(12, tom(base, 0.25)), (9.5, tom(acento, 0.85)), (4, tom(acento, 1.4))]:
            d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=cor)
    if placa:  # Mestre / Grao-Mestre: placa lisa onde o "#N" e escrito (centro em y=230)
        d.rounded_rectangle([84 * S, 215 * S, 172 * S, 246 * S], radius=10 * S, fill=tom(base, 0.3), outline=tom(acento, 1.1), width=3 * S)
    return im.resize((C, C), Image.LANCZOS)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    catalogo = cores_do_catalogo()
    for p in sorted(SRC.glob('*.png')):
        if p.stem in ('beta-tester-moldura', 'ea-moldura'):
            continue  # ja redondas/com arte propria: o app usa a arte antiga ate a P6 entregar
        dest = OUT / p.name
        if dest.exists() and '--force' not in sys.argv:
            continue
        base, acento = catalogo.get(p.stem) or tema(p)
        medalhao(base, acento, p.stem in ('rank-mestre', 'rank-grao-mestre')).save(dest, optimize=True)
        n += 1
    print(n, 'geradas')


if __name__ == '__main__':
    main()
