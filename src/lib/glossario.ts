import { z } from 'astro/zod';
import type { Item } from './verificacoes';

const texto = z.string().trim().min(1);
/** A ordem dos grupos na página do glossário. */
export const GRUPOS = ['Ler os números', 'Instituições e fontes', 'Estado e apoios', 'Economia', 'Ciência', 'Direito e território'] as const;

export const esquemaTermo = z.strictObject({
  termo: texto.max(40),
  /** O nome por extenso, se o termo for uma sigla. */
  nome: texto.max(80).optional(),
  grupo: z.enum(GRUPOS),
  /** Como o termo aparece escrito nas verificações, com maiúsculas e minúsculas. */
  formas: z.array(texto).min(1),
  /** Verificações ou mitos onde a mesma palavra quer dizer outra coisa. */
  exceto: z.array(texto).default([]),
  curta: texto.max(160),
  texto: texto.max(400).optional(),
  fonte: z.strictObject({ entidade: texto, url: z.url({ protocol: /^https?$/ }) }),
});
export type Termo = { id: string; href: string; data: z.infer<typeof esquemaTermo> };
export type Pedaco = { texto: string; termo?: Termo };

/** Uma só expressão com todas as formas, das mais longas para as mais curtas. */
const expressao = (formas: readonly string[]) =>
  new RegExp(`(?<![\\p{L}\\p{N}-])(?:${[...formas].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}-])`, 'gu');

/** Devolve uma função que corta um texto em pedaços. Liga cada termo só na primeira vez que aparece na página. */
export function ligador(termos: readonly Termo[], id: string) {
  const porForma = new Map(termos.filter((t) => !t.data.exceto.includes(id)).flatMap((t) => t.data.formas.map((f) => [f, t] as const)));
  const usados = new Set<Termo>();
  const re = porForma.size ? expressao([...porForma.keys()]) : undefined;
  const cortar = (s: string): Pedaco[] => {
    const pedacos: Pedaco[] = [];
    let fim = 0;
    for (const m of re ? s.matchAll(re) : []) {
      const termo = porForma.get(m[0])!;
      if (usados.has(termo)) continue;
      usados.add(termo);
      pedacos.push({ texto: s.slice(fim, m.index) }, { texto: m[0], termo });
      fim = m.index + m[0].length;
    }
    return [...pedacos, { texto: s.slice(fim) }].filter((p) => p.texto);
  };
  return { cortar, usados };
}

/** Erros que o esquema de um só ficheiro não vê. */
export function conferir(termos: readonly Termo[], ids: ReadonlySet<string>) {
  const donos = new Map<string, string>();
  for (const { data: t } of termos) {
    for (const f of t.formas) {
      if (donos.has(f)) throw new Error(`Glossário: «${f}» está em «${donos.get(f)}» e em «${t.termo}»`);
      donos.set(f, t.termo);
    }
    for (const id of t.exceto) if (!ids.has(id)) throw new Error(`Glossário: «${t.termo}» exclui «${id}», que não existe`);
  }
}

/** As verificações onde o termo aparece, no nosso texto ou numa afirmação. */
export const ondeAparece = (t: Termo, lista: readonly Item[]) => {
  const re = expressao(t.data.formas);
  return lista.filter((v) => !t.data.exceto.includes(v.id) && [v.data.titulo, v.data.resumo, ...v.data.limites, ...v.data.afirmacoes.flatMap((a) => [a.texto, a.explicacao])].join('\n').search(re) >= 0);
};
