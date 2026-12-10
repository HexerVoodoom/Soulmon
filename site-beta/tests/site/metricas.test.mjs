import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { linkComUtm } from '../../functions/_lib/utm.js';
import { consultas } from '../../scripts/metricas.mjs';

describe('origem das visitas', () => {
  it('link da Play leva a UTM em referrer; o do grupo não', () => {
    const play = new URL(linkComUtm('https://play.google.com/store/apps/details?id=com.soulmon', { source: 'youtube', medium: 'video' }));
    expect(play.searchParams.get('id')).toBe('com.soulmon');
    expect(play.searchParams.get('referrer')).toBe('utm_source=youtube&utm_medium=video');
    expect(linkComUtm('https://groups.google.com/g/soulmon-testers', { source: 'youtube' })).not.toContain('referrer');
  });
  it('trocar de idioma mantém a query', () => {
    expect(readFileSync('src/components/LandingD.astro', 'utf8')).toContain('location.href=h+location.search');
  });
  it('clique depois da troca de página continua na origem da visita', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE events (sid, vid, ts, site, type, target, ref_host, utm_source, utm_campaign)');
    const add = db.prepare("INSERT INTO events VALUES ('a','v',?,'soulmon',?,?,?,?,NULL)");
    add.run(Date.now(), 'pageview', null, 'l.instagram.com', null);
    add.run(Date.now(), 'pageview', null, 'soulmon.pages.dev', null);
    add.run(Date.now(), 'click', 'play.google.com/store/apps/details', 'soulmon.pages.dev', null);
    expect({ ...db.prepare(consultas(7)['Por origem']).get() }).toEqual({ origem: 'instagram', pessoas: 1, visitas: 1, paginas: 2, cliques_play: 1, cliques_teste: 0 });
  });
});
