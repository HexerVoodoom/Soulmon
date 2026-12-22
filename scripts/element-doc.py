#!/usr/bin/env python3
"""Gera docs/ELEMENTOS-CORES.md (e, com um caminho como argumento, o HTML autocontido) a partir de
elementCores.data.ts + element-descricoes.txt + os prompts que existirem em E:/Soulmon-assets.
  python scripts/element-doc.py [saida.html]"""
import base64, colorsys, csv, html, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = 'E:/Soulmon-assets'
ler = lambda *p: open(os.path.join(ROOT, *p), encoding='utf8').read()

cores = {m[1]: re.findall(r"'([^']*)'", m[2]) for m in re.finditer(r"^  (\w+): \[(.*)\],$", ler('src/utils/elementCores.data.ts'), re.M)}
desc = dict(l.split('|', 1) for l in ler('scripts/element-descricoes.txt').splitlines() if l)
assert set(cores) == set(desc), sorted(set(cores) ^ set(desc))

prompts = {}
for l in (1, 2, 3):
    p = f'{A}/elementos-novos/lote{l}/prompts-icone-fx.json'
    if os.path.exists(p):
        for x in json.load(open(p, encoding='utf8')):
            if x.get('kind') == 'icone': prompts[x['id']] = (f'lote{l}', x['prompt'])
p = f'{A}/beta3-geradas/elementos-novos/planejamento.csv'
if os.path.exists(p):
    for x in csv.DictReader(open(p, encoding='utf-8-sig')):
        prompts.setdefault(x['id'], ('ChatGPT, folha 4x3 (modelo do PROMPTS.md do Beta3)', f"Pixel art element emblem icon, front-facing symmetric emblem, dark outline: {x['nome']}: {x['motivo_icone']}. Paleta {x['paleta'].replace('|', ' / ')}."))
# os 17 base + 136 derivados foram trocados em 04/10/2026 (Higgsfield); o manifesto daquela leva não foi achado.

def nome_cor(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    H, L, S = colorsys.rgb_to_hls(r, g, b); H *= 360
    if max(r, g, b) - min(r, g, b) < .1: return 'preto' if L < .18 else 'branco' if L > .85 else 'cinza'
    n = next(n for lim, n in ((12, 'vermelho'), (40, 'laranja'), (65, 'amarelo'), (100, 'verde-limão'), (155, 'verde'), (195, 'ciano'), (245, 'azul'), (290, 'violeta'), (335, 'magenta'), (361, 'vermelho')) if H < lim)
    if n == 'laranja' and (L < .38 or S < .45): n = 'marrom'
    return n + (' escuro' if L < .3 else ' claro' if L > .7 else '')

N = json.loads(ler('scripts/element-nomes.json'))  # nomes do app (tileElementName), EN / PT
lista = lambda hs: ', '.join(f'{h} {nome_cor(h)}' for h in hs if h)
md = ['# Elementos: ícone, prompt e cores', '',
      'GERADO por `scripts/element-doc.py` (não edite à mão). As cores são as de `src/utils/elementCores.data.ts`, a mesma tabela que o especial usa no combate.', '',
      '- **Externas**: metade dos pixels mais perto da borda do ícone. No especial: bordas do rastro, fios, riscas, brilho e aura.',
      '- **Internas**: o miolo do ícone. No especial: miolo do rastro (escurecido), faíscas e clarão.',
      '- Cor quase preta clareia um pouco na tela para o brilho aparecer (mesmo matiz).',
      '- **Arte do golpe** (orbe, aura e os outros estados): onde destoava do ícone, foi recolorida pela paleta por `scripts/fx-recolor.py` (lista dos elementos no script).',
      '- **Neutro** é a exceção: rastro, golpe e faíscas em preto e branco, com glitch na entrada e na freada.', '',
      '| id | nome | ícone | externas | internas | prompt |', '|---|---|---|---|---|---|']
for i in sorted(cores):
    c = cores[i]; pr = prompts.get(i)
    md.append(f"| {i} | {N[i]} | {desc[i]} | {lista(c[:2])} | {lista(c[2:])} | {(pr[0] + ': ' + pr[1]).replace('|', '/') if pr else 'não encontrado'} |")
open(os.path.join(ROOT, 'docs/ELEMENTOS-CORES.md'), 'w', encoding='utf8', newline='\n').write('\n'.join(md) + '\n')

if len(sys.argv) > 1:
    def amostras(hs): return ''.join(f'<span class="c"><i style="background:{h}"></i>{h} {nome_cor(h)}</span>' for h in hs if h) or '-'
    cards = []
    for i in sorted(cores):
        b64 = base64.b64encode(open(os.path.join(ROOT, f'src/assets/soulmon/elementos/el-{i}.png'), 'rb').read()).decode()
        pr = prompts.get(i)
        cards.append(f'<article><header><img src="data:image/png;base64,{b64}" alt=""><div><h2>{html.escape(N[i])}</h2><small>{i}</small><p>{html.escape(desc[i])}</p></div></header>'
                     f'<h3>Externas</h3>{amostras(cores[i][:2])}<h3>Internas</h3>{amostras(cores[i][2:])}'
                     + (f'<details><summary>Prompt ({html.escape(pr[0])})</summary><p>{html.escape(pr[1])}</p></details>' if pr else '<p class="n">Prompt: não encontrado</p>') + '</article>')
    open(sys.argv[1], 'w', encoding='utf8').write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elementos e cores</title>'
        '<style>body{background:#12171c;color:#eee;font:16px system-ui;margin:0;padding:12px}main{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}article{background:#1d252c;border-radius:12px;padding:12px}header{display:flex;gap:12px}img{width:96px;height:96px;image-rendering:pixelated}h2{margin:0;font-size:18px}h3{margin:8px 0 4px;font-size:13px}small,.n{color:#aab}p{margin:4px 0}.c{display:inline-flex;align-items:center;gap:6px;margin-right:12px;font-size:13px}.c i{width:28px;height:28px;border-radius:6px;border:1px solid #fff5}input{width:100%;box-sizing:border-box;padding:10px;margin-bottom:12px;font-size:16px}</style>'
        f'<h1>Elementos e cores ({len(cards)})</h1><input placeholder="buscar elemento" aria-label="buscar elemento" oninput="for(const a of document.querySelectorAll(\'article\'))a.hidden=!a.textContent.toLowerCase().includes(this.value.toLowerCase())"><main>' + ''.join(cards) + '</main></html>')
print(len(cores), 'elementos; com prompt:', sum(i in prompts for i in cores), '')
