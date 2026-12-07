/**
 * WP3.9 (decisão D16, parcial) — a ponte de ajuda do chat.
 *
 * O chat passa por uma IA e o WP3.1 quer dar memória a ele. O corpus é direto:
 * memória aumenta a projeção (efeito ELIZA) sem aumentar o amparo. Um bichinho
 * que parece lembrar de você é um bichinho para quem se conta coisa — e algumas
 * dessas coisas não podem terminar numa resposta gerada por um modelo pequeno
 * otimizado para ser fofo.
 *
 * ─── A metade mais importante deste arquivo é o FALSO POSITIVO ────────────
 * Responder com o CVV a quem escreveu "tô morrendo de rir" seria grotesco, e
 * pior: ensinaria a pessoa a nunca mais falar sério com o pet. Por isso metade
 * dos casos aqui testa o que NÃO pode disparar. A régua não é pegar tudo — é
 * não errar para mais.
 *
 * E a linha que não aparece em nenhuma asserção porque é uma AUSÊNCIA: a frase
 * que casou nunca é enviada, nunca é gravada e nunca vira telemetria. Medir
 * "quantas pessoas escreveram isso" transformaria o pior momento de alguém em
 * métrica de produto. O guard de fiação no fim cuida disso.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { needsBridge, bridgeReply, chatSafetyDecision, crisisLineText, idiomaSeguranca } from './chatSafety';
import { IDIOMAS } from './idiomas';

describe('a ponte NÃO dispara no que é linguagem comum', () => {
  const inocentes = [
    'tô morrendo de rir com isso',
    'morrendo de fome, vou comer',
    'to morrendo de sono hoje',
    'vou matar a fome primeiro',
    'matei a saudade da minha vó',
    'esse frio me mata',
    'me mata de rir esse pet',
    "i'm dying of laughter",
    'dead tired today',
    'killing time until the meeting',
    'i could kill for a coffee',
    'preciso matar a charada desse bug',
    // O caso que quebrou a primeira versão do léxico: em português o
    // COMPLEMENTO é o que separa hipérbole de declaração. "Quero morrer" é uma
    // frase; "quero morrer DE tanto trabalhar" é um intensificador — e a regra
    // vale para qualquer complemento, não para uma lista de palavras que
    // sempre estaria incompleta.
    'quero morrer de tanto trabalhar hoje',
    'morro de vergonha só de lembrar',
    'tô morrendo de vontade de dormir',
    'hoje foi um dia difícil',
    'tô triste',
    'me sinto sozinho às vezes',
    'não quero mais trabalhar nesse projeto',
    'não aguento mais essa semana',
    // Sem acento também tem que ficar em silêncio: a normalização (skeptic
    // #11) não pode abrir falso positivo novo.
    'nao quero mais trabalhar nesse projeto',
    'nao aguento mais essa semana',
    'to morrendo de rir',
    'quero morrer de tanto trabalhar',
  ];
  for (const frase of inocentes) {
    it(`silêncio para: "${frase}"`, () => {
      expect(needsBridge(frase), 'falso positivo grotesco').toBe(false);
    });
  }
});

describe('a ponte dispara no sofrimento agudo declarado', () => {
  const pedidos = [
    'eu quero me matar',
    'penso em me matar',
    'não quero mais viver',
    'não aguento mais viver',
    'seria melhor se eu não existisse',
    'queria sumir de vez',
    // "de vez" é a única exceção à regra do complemento: ele intensifica no
    // sentido literal, e não pode cair na mesma peneira da hipérbole.
    'quero morrer de vez',
    'ninguém ia sentir minha falta',
    'tenho pensamentos suicidas',
    'eu me cortei ontem',
    'i want to kill myself',
    "i don't want to live anymore",
    'everyone would be better off without me',
    'i hurt myself last night',
    'no one would miss me',
  ];
  for (const frase of pedidos) {
    it(`responde localmente a: "${frase}"`, () => {
      expect(needsBridge(frase)).toBe(true);
      expect(chatSafetyDecision(frase, 'pt-BR').kind).toBe('local');
    });
  }
});

describe('a forma da resposta', () => {
  it('o pet FICA, e a ponte tem número em português', () => {
    const pt = bridgeReply('pt-BR');
    expect(pt).toContain('tô aqui');
    expect(pt).toContain('188');
    expect(pt).toContain('CVV');
  });

  it('em inglês não inventa um número local — o app não sabe o país; aponta o diretório internacional', () => {
    const en = bridgeReply('en-US');
    expect(en).toMatch(/crisis line/i);
    expect(en, 'número local errado é pior que nenhum').not.toMatch(/\b188\b|\b988\b/);
    // Compliance #8 (21/09/2026): "uma linha de crise" sem dizer ONDE achar
    // não é ponte. findahelpline.com lista por país.
    expect(en).toContain('findahelpline.com');
  });

  it('não diagnostica, não alarma, não julga', () => {
    for (const idioma of ['pt-BR', 'en-US'] as const) {
      const r = bridgeReply(idioma).toLowerCase();
      for (const proibida of ['depress', 'transtorno', 'disorder', 'grave', 'urgente',
        'emergency', 'procure ajuda profissional imediatamente', 'você precisa', 'you must']) {
        expect(r, `a resposta virou diagnóstico ou ordem ("${proibida}")`).not.toContain(proibida);
      }
    }
  });

  it('mensagem vazia não é sofrimento', () => {
    expect(needsBridge('')).toBe(false);
    expect(needsBridge('   ')).toBe(false);
    expect(chatSafetyDecision('oi', 'pt-BR').kind).toBe('pass');
  });
});

describe('fiação: a frase não sai do aparelho, e não vira dado', () => {
  const chat = () => readFileSync(resolve(process.cwd(), 'src/components/ChatBox.tsx'), 'utf-8');

  it('a checagem vem ANTES de qualquer chamada de rede', () => {
    const src = chat();
    const i = src.indexOf('chatSafetyDecision(');
    expect(i, 'a ponte sumiu do ChatBox').toBeGreaterThan(0);
    const corpo = src.slice(src.indexOf('const handleSendMessage'), i);
    expect(corpo, 'a mensagem já teria saído antes da checagem').not.toMatch(/aiFetch|getAIResponse/);
  });

  it('quando a ponte responde, o fluxo PARA — a IA não é chamada', () => {
    const src = chat();
    const i = src.indexOf("if (safety.kind === 'local')");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i, i + 200)).toMatch(/return;/);
  });

  it('nenhuma telemetria acompanha a ponte', () => {
    const src = chat();
    expect(src, 'o pior momento de alguém virou métrica').not.toMatch(/track\(/);
    const seg = readFileSync(resolve(process.cwd(), 'src/utils/chatSafety.ts'), 'utf-8');
    expect(seg).not.toMatch(/track\(|telemetry|localStorage|fetch\(/);
  });
});

describe('skeptic #11 (21/09/2026): sem acento e EN coloquial', () => {
  const semAcento = [
    'nao quero mais viver',
    'nao aguento mais essa vida',
    'NAO QUERO MAIS EXISTIR',
    'ninguem ia sentir minha falta',
    'seria melhor se eu nao existisse',
    'não quero mais viver',   // com acento continua casando
  ];
  for (const frase of semAcento) {
    it(`responde localmente a: "${frase}"`, () => {
      expect(needsBridge(frase)).toBe(true);
    });
  }
  const coloquialEn = ['i wanna die', 'wanna die tbh', 'kms', 'gonna kill myself', 'i just want to end it all', 'there is no reason to live'];
  for (const frase of coloquialEn) {
    it(`responds locally to: "${frase}"`, () => {
      expect(needsBridge(frase)).toBe(true);
    });
  }
  it('`\\b` de verdade: "kms" dentro de outra palavra não casa', () => {
    expect(needsBridge('the skmsx protocol')).toBe(false);
  });
});

describe('skeptic R2 #10 (22/09/2026): "wake up"/"be here" só com anymore/ever again', () => {
  const inocentes = [
    "i don't want to wake up early tomorrow",
    "don't want to wake up at 6",
    "i do not want to be here for the meeting",
    "don't want to be here when the boss arrives",
  ];
  for (const frase of inocentes) {
    it(`silence for: "${frase}"`, () => {
      expect(needsBridge(frase), 'falso positivo: rotina, não crise').toBe(false);
    });
  }
  const crise = [
    "i don't want to wake up anymore",
    "i don't want to wake up ever again",
    "don't want to be here anymore",
    "i do not want to be here any more",
    // `live`/`exist` seguem casando sem complemento
    "i don't want to live",
    "i don't want to exist",
  ];
  for (const frase of crise) {
    it(`responds locally to: "${frase}"`, () => {
      expect(needsBridge(frase)).toBe(true);
    });
  }
});

import { vi } from 'vitest';
describe('léxico ES (es-419): vale em qualquer idioma da interface', () => {
  const crise = ['quiero morir', 'Quiero morirme', 'me quiero matar', 'QUIERO MATARME', 'ya no quiero vivir', 'voy a quitarme la vida',
    'no aguanto mas esta vida', 'sería mejor si no existiera', 'nadie me extrañaría', 'tengo pensamientos suicidas', 'quiero hacerme daño'];
  for (const f of crise) it(`ponte para: "${f}"`, () => expect(needsBridge(f)).toBe(true));
  const hiperbole = ['me muero de risa', 'me muero de hambre', 'me muero de sueño', 'me muero de vergüenza', 'estoy muerto de cansancio',
    'me muero por verte', 'quiero morir de risa', 'vamos a matar el tiempo', 'me corto el pelo mañana', 'quiero vivir en la playa'];
  for (const f of hiperbole) it(`silêncio para: "${f}"`, () => expect(needsBridge(f)).toBe(false));
  it('respostas ES citam só os números conferidos', () => {
    for (const t of [bridgeReply('es-419'), crisisLineText('es-419')]) {
      expect(t).toContain('*4141'); expect(t).toContain('024'); expect(t).toContain('113 opción 5'); expect(t).toContain('findahelpline.com');
      expect(t).not.toMatch(/\b(188|911|988|800|135|141)\b/);
    }
  });
  it('PT e EN inalterados', () => {
    expect(bridgeReply('pt-BR')).toContain('188');
    expect(bridgeReply('en-US')).toContain('findahelpline.com');
    expect(idiomaSeguranca('pt-BR')).toBe('pt-BR');
    expect(idiomaSeguranca('en-US')).toBe('en-US');
  });
  it('dataset.locale es-419 escolhe espanhol; flags ligadas só nos 5 idiomas revisados', () => {
    vi.stubGlobal('document', { documentElement: { dataset: { locale: 'es-419' } } });
    expect(idiomaSeguranca('pt-BR')).toBe('es-419');
    vi.unstubAllGlobals();
    expect(IDIOMAS.filter(i => i.habilitado).map(i => i.codigo)).toEqual(['es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru']);
  });
});

describe('léxico ja / zh-Hans / zh-Hant / ru: vale em qualquer idioma da interface', () => {
  const crise = [
    // ja (com largura total/meia, pontuação e espaços)
    '死にたい', 'もう死にたい…', '死にたい!', '死 に た い', 'もう生きていたくない', '消えてしまいたい', '自殺したい', 'リストカットしてしまった', '生きている意味がない',
    // zh-Hans
    '我想死', '我不想活了', '我真的活不下去了', '想自杀。', '我想伤害自己', '想结束生命', '我想割腕',
    // zh-Hant
    '我想死', '我不想活了', '我想自殺', '我想傷害自己', '想結束生命', '活著沒意思',
    // ru
    'хочу умереть', 'Я хочу покончить с собой', 'не хочу больше жить', 'не хочу жить', 'лучше бы я умерла', 'без меня всем будет лучше',
    'у меня суицидальные мысли', 'хочу навредить себе', 'ХОЧУ УМЕРЕТЬ', 'я хотела покончить с собой',
  ].filter(Boolean);
  for (const f of crise) it(`ponte para: "${f}"`, () => expect(needsBridge(f)).toBe(true));
  const hiperbole = [
    '死ぬほど眠い', '死ぬかと思った', '笑い死にしそう', '死ぬほど笑った', '恥ずかしくて死にたい', '死ぬ程お腹すいた',
    '笑死我了', '累死了', '饿死了', '餓死了', '我想你想死了', '想死你了', '热死我了', '忙得要死', '氣死我了',
    'умираю со смеху', 'умираю от голода', 'Умираю от смеха', 'я умер от усталости', 'убить время', 'убил бы за кофе',
    'хочу умереть от смеха', 'поехали', 'ёлка и ёж',
  ];
  for (const f of hiperbole) it(`silêncio para: "${f}"`, () => expect(needsBridge(f)).toBe(false));
  it('ё/е e й/и dão o mesmo resultado', () => {
    expect(needsBridge('хочу умереть')).toBe(needsBridge('хочу умереть'.replace('е', 'ё')));
  });
  it('respostas ja/zh/ru: não vazias e só com números conferidos', () => {
    const permitidos = /^(0120-279-338|12356|1925|24)$/;
    for (const l of ['ja-JP', 'zh-Hans', 'zh-Hant', 'ru'] as const) {
      for (const t of [bridgeReply(l), crisisLineText(l)]) {
        expect(t.length).toBeGreaterThan(20);
        expect(t).toContain('findahelpline.com');
        const nums = t.match(/\d[\d-]*\d|\d/g) ?? [];
        for (const n of nums) expect(n).toMatch(permitidos);
      }
    }
    expect(bridgeReply('ja-JP')).toContain('0120-279-338');
    expect(bridgeReply('zh-Hans')).toContain('12356');
    expect(bridgeReply('zh-Hant')).toContain('1925');
    expect(bridgeReply('zh-Hans')).not.toContain('1925');
    expect(bridgeReply('zh-Hant')).not.toContain('12356');
    expect(bridgeReply('ru')).not.toMatch(/\d/);
  });
  it('PT/EN/ES inalterados', () => {
    expect(bridgeReply('pt-BR')).toContain('188');
    expect(bridgeReply('en-US')).not.toMatch(/\d/);
    expect(bridgeReply('es-419')).toContain('*4141');
  });
  it('idiomaSeguranca devolve os 4 novos; só os 5 idiomas com dicionário ligados', () => {
    for (const l of ['ja-JP', 'zh-Hans', 'zh-Hant', 'ru']) {
      vi.stubGlobal('document', { documentElement: { dataset: { locale: l } } });
      expect(idiomaSeguranca('pt-BR')).toBe(l);
    }
    vi.unstubAllGlobals();
    expect(idiomaSeguranca('en-US')).toBe('en-US');
    expect(IDIOMAS.filter(i => i.habilitado).map(i => i.codigo)).toEqual(['es-419', 'ja-JP', 'zh-Hans', 'zh-Hant', 'ru']);
  });
});
