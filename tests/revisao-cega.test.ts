import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { vistaCega } from '../scripts/revisao-cega.mjs';

const pasta = 'src/content/verificacoes/';

it('mostra o artigo, as afirmações e as fontes, sem as conclusões do autor', () => {
  for (const f of readdirSync(pasta).filter((n) => n.endsWith('.yaml'))) {
    const yaml = readFileSync(pasta + f, 'utf8');
    const original = parse(yaml);
    const vista = vistaCega(yaml);
    expect(Object.keys(vista)).toEqual(['artigo', 'acesso', 'afirmacoes', 'fontes']);
    expect(vista.artigo.url).toBe(original.artigo.url);
    expect(vista.afirmacoes.map((a: { texto: string }) => a.texto)).toEqual(original.afirmacoes.map((a: { texto: string }) => a.texto));
    for (const a of vista.afirmacoes) expect(Object.keys(a)).toEqual(['n', 'texto', 'autor', 'citado']);
    for (const s of vista.fontes) expect(Object.keys(s)).toEqual(['titulo', 'entidade', 'data', 'url']);
  }
});
