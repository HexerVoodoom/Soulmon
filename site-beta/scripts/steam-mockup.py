"""Gera public/imprensa/widgets/steam-mockup.mp4 e o poster. Uso: python scripts/steam-mockup.py [caminho/do/ffmpeg]"""
import subprocess, sys
from pathlib import Path

PUB = Path(__file__).resolve().parent.parent / 'public'
OUT = PUB / 'imprensa/widgets/steam-mockup.mp4'
FF = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
FT = r"fontfile='C\:/Windows/Fonts/segoeuib.ttf'"
# anda para a ESQUERDA em 0-3 s e 6-9 s; o sprite original olha para a direita, por isso o hflip.
X = 'if(lt(t,3),1080-60*t,if(lt(t,6),900,if(lt(t,9),900-60*(t-6),720)))'
Y = '552-if(lt(t,3)+between(t,6,9),abs(10*sin(t*9)),0)'


def balao(x, tx, texto, quando):
    return (f"drawbox=x={x}:y=470:w=300:h=64:color=white@0.95:t=fill:enable='{quando}',"
            f"drawtext={FT}:text='{texto}':x={tx}:y=490:fontsize=20:fontcolor=0x10201e:enable='{quando}'")


filtro = ';'.join([
    '[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=6,eq=brightness=-0.3,setsar=1[bg]',
    '[1:v]scale=344:-1,crop=344:596:0:0[shot]',
    '[2:v]scale=128:128:flags=neighbor,hflip[pet]',
    f"[bg]drawbox=x=80:y=40:w=360:h=644:color=0x171a21:t=fill,drawbox=x=80:y=40:w=360:h=32:color=0x2a475e:t=fill,"
    f"drawtext={FT}:text='Soulmon':x=92:y=46:fontsize=18:fontcolor=white,"
    f"drawtext={FT}:text='STEAM':x=372:y=48:fontsize=14:fontcolor=0x66c0f4,"
    f"drawbox=x=0:y=680:w=1280:h=40:color=black@0.7:t=fill,"
    f"drawtext={FT}:text='Soulmon · Steam':x=16:y=692:fontsize=16:fontcolor=white@0.8[w]",
    '[w][shot]overlay=88:80[ws]',
    f"[ws][pet]overlay=x='{X}':y='{Y}'[a]",
    f"[a]{balao(820, 836, 'Hi! Time for some water?', 'between(t,3,6)')},"
    f"{balao(560, 590, 'Task done! +10 EXP', 'gte(t,9)')},format=yuv420p[out]",
])
entradas = [x for f in ('site/hero-desktop-1440.webp', 'print/home-en-720.webp', 'sprites/fogo-rookie.webp')
            for x in ('-loop', '1', '-i', str(PUB / f))]
subprocess.run([FF, '-v', 'error', '-y', *entradas, '-filter_complex', filtro, '-map', '[out]', '-t', '12', '-r', '30',
                '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', str(OUT)], check=True)
subprocess.run([FF, '-v', 'error', '-y', '-ss', '4.5', '-i', str(OUT), '-frames:v', '1', '-q:v', '3',
                str(OUT.with_name('steam-mockup-poster.webp'))], check=True)
