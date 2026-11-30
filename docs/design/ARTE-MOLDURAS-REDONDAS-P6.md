# Molduras redondas (medalhões) — especificação de arte para a P6

Caminho: `src/assets/soulmon/molduras-redondas/<id>.png`. Trocar o arquivo troca a moldura; nenhum código muda.

## Formato
- PNG RGBA, **256×256**, alfa real, até 60 KB.
- Abertura **circular** de **176 px** (raio 88), centrada em (128,128), 100% transparente. O app desenha a abertura a 94% do avatar (o anel morde 3%).
- Anel grosso de medalhão: do raio 88 até ~124 (cerca de 36 px). Nada opaco dentro do raio 88; enfeites podem usar o resto do canvas.
- Fora do anel: transparente (gerar em fundo `#00FF00` chapado e recortar).
- Desenho legível a 44 px de lado final (ranking: abertura de 32 px).
- Robusto, madeira / cobre / cristal, **cada moldura com tema próprio**; sem engrenagem. Molduras de elemento seguem o elemento (regra de identidade: sem turquesa/cobre onde o tema não pede).
- `rank-mestre` e `rank-grao-mestre`: placa lisa horizontal centrada em y=230 (cerca de 88×30 px); o "#N" é texto do app.
- Sem texto na arte.

## Molduras a recriar
- `beta-tester-moldura`
- `conquista-constancia`
- `ea-moldura`
- `evento-lua-colheita`
- `evento-primeira-season`
- `founder-moldura`
- `frame-cerejeira-galhos-em-flor`
- `frame-cerejeira-petalas-em-espiral`
- `frame-el-agua`
- `frame-el-ar`
- `frame-el-arcano`
- `frame-el-eletricidade`
- `frame-el-espaco`
- `frame-el-fada`
- `frame-el-fogo`
- `frame-el-gravidade`
- `frame-el-industrial`
- `frame-el-luz`
- `frame-el-marcial`
- `frame-el-morte`
- `frame-el-planta`
- `frame-el-som`
- `frame-el-sombra`
- `frame-el-tempo`
- `frame-el-terra`
- `frame-el-vida`
- `frame-el-vigor`
- `frame-el-vileza`
- `frame-jardim-guirlanda-silvestre`
- `frame-jardim-hera-e-margaridas`
- `frame-lava-basalto-rachado`
- `frame-lava-coroa-de-brasas`
- `frame-mar-profundo-coral-e-concha`
- `frame-mar-profundo-tentaculos-de-luz`
- `frame-neve-coroa-de-pinheiro`
- `frame-neve-geada-cristalina`
- `frame-ruinas-concreto-e-vergalhao`
- `frame-ruinas-sucata-florida`
- `loja-brasa`
- `loja-cristal`
- `loja-folhagem`
- `rank-bronze`
- `rank-diamante`
- `rank-grao-mestre`
- `rank-madeira`
- `rank-mestre`
- `rank-ouro`
- `rank-platina`
- `rank-prata`

`basico` é o anel preto em CSS; um `basico.png` aqui passa a valer, se o dono quiser arte para ela.

`beta-tester-moldura` vem do PR de pré-lançamento e `ea-moldura` do PR dos prêmios do early access: sem arquivo redondo, o app usa a arte 192² delas (`molduras/<id>.png`). A `ea-moldura` 192² já é a arte final "holograma" da P6; a versão 256² segue pendente.

Os arquivos atuais são provisórios, gerados por `scripts/molduras-redondas-provisorias.py` a partir das cores da arte antiga.
