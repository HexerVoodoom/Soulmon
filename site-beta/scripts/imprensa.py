# Gera o material de download da pagina de imprensa (public/imprensa). Rode em site-beta: python scripts/imprensa.py
# Fonte sempre o arquivo canonico atual; a saida e sobrescrita.
import io, json, subprocess, zipfile
from pathlib import Path
from PIL import Image

OUT = Path('public/imprensa')
LOGOS = {'soulmon-logo-completo': r'E:/Soulmon-marketing/site-assets/logo-completo-alfa.png',
         'soulmon-logo-compacto': r'E:/Soulmon-marketing/blockbuster/assets/logo_alpha.png'}
ESTAGIOS = {'rookie': '1', 'champion': '2', 'ultimate': '3', 'mega': '4', 'ultra': '5'}
nos = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import { CAMINHOS, PRINCIPAL, sprite } from './src/lib/arvore.mjs';
const r = [];
for (const lin of Object.keys(PRINCIPAL)) {
  r.push([lin, 'inicio', 'rookie', `/sprites/${lin}-rookie`], [lin, 'zenite', 'ultra', `/sprites/${lin}-ultra`]);
  for (const cm of CAMINHOS) for (const fm of ['champion', 'ultimate', 'mega']) r.push([lin, cm, fm, sprite(lin, cm, fm)]);
}
console.log(JSON.stringify(r));
"""]))

def pacote(nome, arquivos):
    with zipfile.ZipFile(OUT / nome, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in arquivos:
            info = zipfile.ZipInfo(f.name, (2026, 1, 1, 0, 0, 0))  # data fixa: rodar de novo nao muda o zip
            z.writestr(info, f.read_bytes(), zipfile.ZIP_DEFLATED)

def png(origem, destino, lado=None):
    im = Image.open(origem).convert('RGBA')
    if lado:  # pixel art: ampliacao inteira, sem suavizar
        assert lado % im.width == 0, f'ampliacao nao inteira: {origem}'
        im = im.resize((lado, lado), Image.NEAREST)
    assert im.getchannel('A').getextrema()[0] == 0, f'sem transparencia: {origem}'
    im.save(destino, optimize=True)
    return destino

(OUT / 'soulmons').mkdir(parents=True, exist_ok=True)
logos = [png(o, OUT / f'{n}.png') for n, o in LOGOS.items()]
def melhor(s):  # ramos secundarios so existem em 128 no site; e a arte aprovada, entao ela e a fonte
    cheio = f'public{s}.webp'
    return cheio if Path(cheio).exists() else f'public{s}-128.webp'

soulmons = [png(melhor(s), OUT / 'soulmons' / f'{lin}-{ESTAGIOS[fm]}-{cm}.png', 512) for lin, cm, fm, s in nos]
assert len(soulmons) == 44
pacote('soulmon-logos.zip', logos)
pacote('soulmon-evolucoes.zip', soulmons)
# NPCs: os bustos que o jogo ja usa (src/assets), PNG ate 640 px (download; o ZIP tem teto de 25 MiB) e miniatura webp (tela).
(OUT / 'npcs').mkdir(exist_ok=True)
npcs = []
for slug, _, arte in json.loads(Path('src/content/npcs.json').read_text(encoding='utf-8')):
    origem = Path('../src/assets') / arte
    if not origem.exists():  # shortcut: mercadores da Feira so existem no #1767; apos o merge este ramo morre
        origem = io.BytesIO(subprocess.check_output(['git', 'show', f'origin/feat/feira-npcs:src/assets/{arte}']))
    npcs.append(png(origem, OUT / 'npcs' / f'{slug}.png'))
    im = Image.open(npcs[-1])
    im.thumbnail((640, 640))
    im.save(npcs[-1], optimize=True)
    im.thumbnail((256, 256))
    im.save(OUT / 'npcs' / f'{slug}.webp', quality=82)
pacote('soulmon-npcs.zip', npcs)
assert (OUT / 'soulmon-npcs.zip').stat().st_size < 25 * 1024 * 1024, 'Cloudflare Pages recusa arquivo acima de 25 MiB'
print(len(logos), 'logos', len(soulmons), 'soulmons', len(npcs), 'npcs')
