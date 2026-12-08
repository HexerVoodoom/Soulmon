/**
 * A RÉGUA DA NARRATIVA — trava o vocabulário de `docs/NARRATIVA-E-UNIVERSO.md`.
 *
 * ## Por que este arquivo existe
 *
 * A bíblia do universo (21/09/2026) tem uma seção de vocabulário canônico com
 * uma coluna "proibido / por quê", e o parecer do `soulmon-guarda-linha-vermelha`
 * sobre ela terminou pedindo esta régua por escrito (proposta P13): *"a mitigação
 * tem de ser EXECUTÁVEL, não editorial — sem esse teste, a palavra volta na
 * próxima feature"*.
 *
 * O precedente é medido, não teórico. Este repositório já viu:
 *
 * - `ArenaGame.tsx` reintroduzir dois sons cortados com 3.974 testes verdes,
 *   porque o corte era prosa e não régua (`src/utils/cortes.contract.test.ts`);
 * - o widget Android manter três frases de cobrança que a spec mandou remover,
 *   porque nenhum teste em `node` alcança Kotlin
 *   (`src/plugins/widgetSemCobranca.contract.test.ts`).
 *
 * Vocabulário é justamente o que se lê. Então é o que dá para travar.
 *
 * ## A ideia: uma lista de exceções DECLARADAS, não uma lista de pendências
 *
 * ⚠️ **O dono decidiu em 21/09/2026, e a decisão muda o estatuto desta tabela.**
 * Perguntado sobre trocar `Vírus/Dado/Vacina`, `Glitchtama`, `Serah`, `Pyraka` e
 * `Zeed`, ele respondeu **"nenhum, aceito todos assim"**. ⚰️ **Em 29/09/2026 ele
 * reverteu a parte dos rótulos**: os caminhos viraram Poder/Harmonia/Benevolência
 * e o termo antigo passou a ser VETADO (§14.5). Então a tabela
 * `EXCECOES` abaixo não é mais dívida a quitar: é a lista do que ficou, por
 * decisão registrada (`docs/REGISTRO-DE-DECISOES.md`).
 *
 * O guard continua valendo, e por dois motivos que sobrevivem à decisão:
 *
 * - **os termos NUNCA aceitos continuam travados** — `tamer`, `domador`,
 *   `treinador`, `digievolução`, `mundo digital`. Esses não têm exceção
 *   nenhuma, e é por eles que esta régua existe;
 * - **espalhar um termo aceito para um arquivo NOVO continua reprovando.** A
 *   decisão foi "fica como está", não "use à vontade": arquivo novo é uma
 *   escolha nova, e ela passa a ser visível em vez de silenciosa.
 *
 * Deliberadamente NÃO asserto o número de ocorrências por arquivo: contagem
 * apodrece a cada edição não relacionada, e este repositório tem cinco lápides
 * de número que apodreceu (a `CACHE_VERSION` do `CLAUDE.md`, o `wc -l` do
 * `App.tsx`, as referências `arquivo:linha`). Conjunto de arquivos não apodrece.
 *
 * ## O que esta régua NÃO alcança, dito por extenso
 *
 * - Ela lê **fonte**, não tela. Termo montado por concatenação
 *   (`'Vír' + 'us'`) ou vindo do servidor passa.
 * - Ela não sabe se a string é visível: um comentário com a palavra reprova
 *   junto. É de propósito — comentário vira texto na próxima refatoração, e o
 *   falso positivo custa uma linha na tabela, enquanto o falso negativo custa a
 *   palavra de volta na tela.
 * - Ela não julga tom. As doze leis (§2 da bíblia) e o checklist (§17) são de
 *   leitura humana ou de agente; nenhum teste reprova uma frase por ser
 *   cobrança. Isso continua sendo trabalho do `soulmon-guarda-linha-vermelha`.
 * - Os **ids** do save (`virus`/`data`/`vaccine`, `champion-virus`) são
 *   minúsculos e estão fora do alvo por desenho — a linha vermelha #20 diz que
 *   chave só se acrescenta, e trocar id não tem ganho nenhum de PI.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// `fileURLToPath`, não `.pathname`: no Windows o pathname vem `/D:/…` e o `join` vira `D:\D:\…`.
const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(RAIZ, 'src');
const BIBLIA = join(RAIZ, 'docs', 'NARRATIVA-E-UNIVERSO.md');

/** Fontes de texto de jogador. Testes ficam de fora: um teste PRECISA citar o
 *  termo que ele trava, e reprová-lo por isso tornaria a régua impossível. */
function fontesDeTexto(): string[] {
  const saida: string[] = [];
  const anda = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const cheio = join(dir, nome);
      if (statSync(cheio).isDirectory()) { anda(cheio); continue; }
      if (!/\.(ts|tsx)$/.test(nome)) continue;
      if (/\.(test|spec)\.(ts|tsx)$/.test(nome)) continue;
      saida.push(cheio);
    }
  };
  anda(SRC);
  return saida;
}

/**
 * Os termos vetados pela §12 da bíblia que dá para ler em fonte.
 *
 * `motivo` é o que aparece no erro — quem tropeçar nisto daqui a um ano precisa
 * entender a proibição sem abrir a bíblia.
 */
const TERMOS: { termo: string; re: RegExp; motivo: string }[] = [
  {
    termo: 'Weave',
    re: /\bWeave\b/,
    motivo:
      'o par EN do galho Harmonia (ex-`data`) NÃO é "Weave" — *the Weave* é a trama de magia de ' +
      'Forgotten Realms / D&D, franquia banida. A bíblia §6.6 fixa **Braid** ' +
      'para lore NOVO; o ponto que já existe é exceção declarada abaixo.',
  },
  {
    termo: 'Vírus/Vacina/Virus/Vaccine (rótulo)',
    re: /(Vírus|Vacina|Vaccine|\bVirus\b)/,
    motivo:
      'VETADO desde 29/09/2026: o dono pediu "remova toda menção a virus, data e ' +
      'vacina e substitua por poder, harmonia e benevolência" (REGISTRO-DE-DECISOES ' +
      '§14.5, que reverte a §14.4 de 21/09/2026). Os caminhos são Poder / Harmonia / ' +
      'Benevolência (EN Power / Harmony / Benevolence); ids `power|harmony|benevolence`. ' +
      'A única exceção é a lápide mínima abaixo — o resto é migração legada, que monta ' +
      'o termo por partes. Ruptura / Trama / Guarda seguem vocabulário de MUNDO (bíblia §6.6).',
  },
  {
    termo: 'Glitchtama',
    re: /Glitchtama/,
    motivo:
      '"-tama" é eco fonético de marca registrada de brinquedo, e aparece num ' +
      'app de bichinho virtual, que é a classe de produto onde essa marca é ' +
      'mais forte. ⚠️ O DONO DECIDIU MANTER em 21/09/2026 (§14.4): o que este ' +
      'termo trava é o espalhamento para arquivo NOVO, não o que já existe.',
  },
  {
    termo: 'domador/treinador/tamer',
    re: /\b(domador|domadora|treinador|treinadora|tamer)\b/i,
    motivo:
      'fronteira de PI direta com o vocabulário de outra franquia. O jogador é ' +
      '**você**, em 2ª pessoa — a bíblia §12 não tem palavra para "quem treina" ' +
      'porque ninguém treina ninguém neste universo.',
  },
  {
    termo: 'digievolução/digievoluir',
    re: /\bdigi[ée]volu/i,
    motivo: 'marca de terceiro. O termo é **forma** / **mudar de forma** (§12).',
  },
  {
    termo: 'mundo digital',
    re: /\b(mundo digital|digital world)\b/i,
    motivo:
      'colisão frontal com o nome do mundo de outra franquia. O lugar se chama ' +
      '**a Malha** / the Mesh (bíblia §3).',
  },
  {
    termo: 'contraparte digital da alma',
    re: /(contraparte digital|digital counterpart)/i,
    motivo:
      'a premissa "parte da sua alma vive num aparelho" é camada pesada de mundo (bíblia §16) e a L1 tira ' +
      '"sua alma" de frase de produto. O dono decidiu em 20/10/2026 que a apresentação do Soulmon recém-nascido ' +
      'diz a frase LITERAL (REGISTRO-DE-DECISOES §156). Fora desse arquivo continua vetada.',
  },
];

/**
 * AS EXCEÇÕES: onde cada termo vetado está, e por decisão de quem.
 *
 * Medido em 21/09/2026. **Todas foram ACEITAS pelo dono no mesmo dia** — a
 * coluna `proposta` guarda a proposta que as cobria e que ele fechou.
 *
 * **Como usar:** esta lista não precisa encolher. Se um dia o dono reabrir e
 * trocar o termo num arquivo, tire o arquivo daqui — o 3º teste reclama
 * sozinho quando isso acontecer e a linha ficar sobrando.
 */
const EXCECOES: Record<string, { arquivos: string[]; proposta: string }> = {
  'Weave': {
    proposta: 'P1 — par EN do galho Harmonia (ex-`data`). ACEITO PELO DONO em 21/09/2026',
    arquivos: [
      // O único ponto no app: o léxico de nome de skill, que compõe
      // "Weave of <algo>" e vai para a Página do Pet. O verbo comum em
      // minúscula ("weave protective magic", em `oracle.ts`) NÃO é alvo — o
      // que colide é o nome próprio, e por isso a regex exige a maiúscula.
      'src/utils/soulProfile/ficha/skills.ts',
    ],
  },
  'Vírus/Vacina/Virus/Vaccine (rótulo)': {
    proposta: 'P1 — ACEITO em 21/09/2026 e REVERTIDO pelo dono em 29/09/2026 (§14.5): o rótulo saiu do app',
    arquivos: [
      // Lápide de UMA linha registrando os nomes antigos — não é rótulo de interface.
      'src/utils/oracle.ts',
      // Réguas que VETAM o termo em outras superfícies (precisam soletrá-lo).
      'src/components/guild/guildSemCobranca.contract.test.ts',
      'src/utils/branchRename.contract.test.ts',
    ],
  },
  'Glitchtama': {
    proposta: 'P5 — rótulo do item. ACEITO PELO DONO em 21/09/2026',
    arquivos: [
      // 01/12/2026, dono (modal): Golden Glitchtama do plano de assinatura é a compensação do bebê genérico (§P5-BB-DEMORA).
      'src/components/BBDemorando.tsx',
      'src/utils/entitlements.ts',
      'src/utils/goldenGlitchtama.ts',
      // 08/12/2026, D-72 (DECISOES-DONO-NOITE-2026-12-07): o Glitchtama é o prêmio do convidado da indicação.
      'src/components/IndicacaoCodigo.tsx',
      'src/components/SoulmonOnboarding.tsx',
      'src/utils/mensageiro.ts',
      'src/utils/memberPack.ts', // 01/12/2026: o Golden vem no pacote mensal da assinatura (§P5-ASSINATURA-2)
      'src/utils/subscription.ts', // divulgação pré-compra nomeia o item (§P5-ASSINATURA-3)
      'src/utils/inicioBB.ts',
      // 10/11/2026, pedido do dono: o Desfeito vende o item (EXCEÇÃO DE TESTE, flag em glitchtamaTeste.ts) — o botão leva o nome do item.
      'src/components/nav/GuildaMapPage.tsx',
      'src/utils/glitchtamaTeste.ts',
      'src/App.tsx',
      'src/components/nav/AreaView.tsx',
      'src/components/play/PlaySheets.tsx',
      'src/components/CompanionHUD.tsx',
      'src/components/DungeonGame.tsx',
      'src/components/HelpModal.tsx',
      'src/components/NightmareBattle.tsx',
      'src/contexts/GameStateContext.tsx',
      'src/utils/dungeonBase.ts', // movido de dungeon.ts em 26/10/2026 (perf do bundle), mesmo uso — não é espalhamento
      'src/utils/glitchtamaDrop.ts', // dono único do drop raro do item (pedido do dono, 05/11/2026, REGISTRO §226); módulo novo por pedido, não espalhamento
      'src/utils/gainArt.ts',
      'src/utils/itemArt.ts',
      'src/utils/shop.ts',
      'src/utils/specialItemUse.ts',
      // 10/11/2026, decisão do dono (REGISTRO §276): o item vira buff semanal de +10% — dono único da regra, o crédito na virada e a linha de UI do buff.
      'src/utils/glitchtamaBuff.ts',
      'src/utils/dailyReset.ts',
      'src/components/EvolutionPath.tsx',
    ],
  },
  'contraparte digital da alma': {
    proposta: 'DECISÃO DO DONO em 20/10/2026 (modal da apresentação do Soulmon, REGISTRO §156): a frase fica literal, ' +
      'em conflito declarado com a L1 e a §16. Alternativa que perdeu: reescrever sem alma/digital',
    arquivos: [
      // A fala de apresentação depois do batismo (EN + PT).
      'src/utils/soulmonIntro.ts',
    ],
  },
};

describe('régua da narrativa — vocabulário da bíblia (§12)', () => {
  const fontes = fontesDeTexto();

  it('nenhum termo vetado aparece fora das exceções declaradas', () => {
    const novos: string[] = [];

    for (const { termo, re, motivo } of TERMOS) {
      const permitidos = new Set(EXCECOES[termo]?.arquivos ?? []);
      for (const arquivo of fontes) {
        const rel = relative(RAIZ, arquivo).split('\\').join('/');
        if (permitidos.has(rel)) continue;
        if (!re.test(readFileSync(arquivo, 'utf8'))) continue;
        novos.push(`${rel} → "${termo}"\n      ${motivo}`);
      }
    }

    expect(
      novos,
      'termo vetado pela §12 da bíblia num arquivo fora da tabela EXCECOES.\n' +
        'Os termos aceitos pelo dono (21/09/2026) ficam onde já estavam — ' +
        'espalhá-los para um arquivo novo é uma escolha nova. Use o termo ' +
        'canônico, ou declare o arquivo aqui com a decisão que o cobre.',
    ).toEqual([]);
  });

  it('a tabela de exceções não aponta para arquivo que não existe mais', () => {
    const fantasmas: string[] = [];
    for (const [termo, { arquivos }] of Object.entries(EXCECOES)) {
      for (const rel of arquivos) {
        if (!existsSync(join(RAIZ, rel))) fantasmas.push(`${termo}: ${rel}`);
      }
    }
    expect(
      fantasmas,
      'a tabela EXCECOES cita arquivo inexistente — ela vira mentira em silêncio, ' +
        'que é exatamente o modo de falha que esta régua existe para impedir.',
    ).toEqual([]);
  });

  it('todo arquivo das exceções ainda contém o termo (senão a linha sobra)', () => {
    const resolvidos: string[] = [];
    for (const { termo, re } of TERMOS) {
      for (const rel of EXCECOES[termo]?.arquivos ?? []) {
        const cheio = join(RAIZ, rel);
        if (!existsSync(cheio)) continue;
        if (!re.test(readFileSync(cheio, 'utf8'))) {
          resolvidos.push(`${termo}: ${rel}`);
        }
      }
    }
    expect(
      resolvidos,
      'estes arquivos já não têm o termo vetado: tire a linha da EXCECOES.\n' +
        'Exceção que sobra depois do trabalho feito vira ruído, e ruído é o que ' +
        'ensina o próximo leitor a ignorar a tabela inteira.',
    ).toEqual([]);
  });
});

describe('régua da narrativa — a bíblia não apodrece', () => {
  it('todo caminho `src/…` citado na bíblia existe', () => {
    const texto = readFileSync(BIBLIA, 'utf8');
    const citados = new Set(
      [...texto.matchAll(/`((?:src|functions|workers|desktop)\/[^`]+?\.(?:ts|tsx|js))`/g)]
        .map(m => m[1]),
    );

    const sumidos = [...citados].filter(rel => !existsSync(join(RAIZ, rel)));

    expect(
      sumidos,
      'a bíblia cita arquivo que não existe. A §10 (mecânica → significado) só ' +
        'vale enquanto cada linha aponta para código real — uma citação morta é ' +
        'como este repositório já perdeu o `CLAUDE.md` para o apodrecimento.',
    ).toEqual([]);
  });

  it('as doze leis estão todas declaradas na tabela de leis', () => {
    const texto = readFileSync(BIBLIA, 'utf8');
    const faltando = Array.from({ length: 12 }, (_, i) => `L${i + 1}`)
      .filter(lei => !new RegExp(`\\*\\*${lei}\\*\\*`).test(texto));

    expect(
      faltando,
      'lei citada pelo documento e ausente da tabela da §2. As leis são o que ' +
        'impede lore novo de virar cobrança; uma lei que só existe na referência ' +
        'não obriga ninguém.',
    ).toEqual([]);
  });
});

describe('régua da narrativa — Files/Arquivos e `.exe` (16/11/2026)', () => {
  it('a bíblia declara o termo canônico e a fronteira (só itens listados; nunca a criatura)', () => {
    const texto = readFileSync(BIBLIA, 'utf8');
    expect(texto).toContain('**Arquivos / Files**');
    expect(texto).toContain('`<nome>.exe`');
    expect(texto).toMatch(/nunca\*\* nomeia a criatura/);
  });
  it('a pasta de itens se chama Arquivos/Files na UI (Mochila.tsx), sem renomear o componente', () => {
    const fonte = readFileSync(join(SRC, 'components', 'home', 'Mochila.tsx'), 'utf8');
    expect(fonte).toContain("tx('Arquivos', 'Files')");
  });
});
