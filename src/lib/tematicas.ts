import { z } from 'astro/zod';
import { quemDisse } from './autoria';
import { esquemaCronologiaTematica } from './esquema-cronologia';
import { esquemaNumeros } from './esquema-numeros';
import type { Item } from './verificacoes';

const texto = z.string().trim().min(1);
export const MINIMO_VERIFICACOES = 4;
export const MINIMO_ORGAOS = 2;

/** Uma temática junta afirmações já verificadas, por pergunta. Cada uma indica-se como `<id da verificação>#<número>`. */
export const esquemaTematica = z.strictObject({
  titulo: texto.max(60),
  apresentacao: texto.max(400),
  perguntas: z
    .array(
      z.strictObject({
        pergunta: texto.max(90),
        resposta: texto.max(320),
        afirmacoes: z
          .array(z.string().regex(/^[a-z0-9-]+#[1-9]\d*$/, 'Use <id da verificação>#<número da afirmação>'))
          .min(2)
          .refine((l) => new Set(l).size === l.length, 'Há afirmações repetidas nesta pergunta'),
      }),
    )
    .min(2),
  porSaber: z.array(texto).default([]),
  /** Cronologia interativa, com fontes próprias. Os marcos não têm classificação. */
  cronologia: esquemaCronologiaTematica.optional(),
  /** Gráficos e factos com fonte própria, que não vêm de artigos verificados. Ficam numa secção à parte. */
  numeros: esquemaNumeros.optional(),
});

/** `lista` são todas as verificações, da mais recente para a mais antiga. */
export function montarTematica(id: string, data: z.infer<typeof esquemaTematica>, lista: readonly Item[]) {
  const erro = (m: string) => new Error(`Temática «${id}»: ${m}`);
  const posicao = new Map(lista.map((v, i) => [v.id, i]));
  const perguntas = data.perguntas.map((p) => ({
    ...p,
    // A ordem é sempre a data do artigo: nunca é uma escolha de quem escreve a página.
    afirmacoes: p.afirmacoes
      .map((ref) => {
        const [idV, n] = ref.split('#');
        const i = posicao.get(idV) ?? -1;
        const v = lista[i];
        const a = v?.data.afirmacoes[Number(n) - 1];
        if (!a) throw erro(`a afirmação «${ref}» não existe`);
        return { ...a, i, n: Number(n), v, href: `${v.href}#afirmacao-${n}`, pessoa: quemDisse(v.data, a) };
      })
      .sort((a, b) => a.i - b.i || a.n - b.n),
  }));
  const usadas = new Set(perguntas.flatMap((p) => p.afirmacoes.map((a) => a.v)));
  const verificacoes = lista.filter((v) => usadas.has(v));
  const orgaos = new Set(verificacoes.map((v) => v.data.artigo.orgao)).size;
  if (verificacoes.length < MINIMO_VERIFICACOES || orgaos < MINIMO_ORGAOS)
    throw erro(`precisa de ${MINIMO_VERIFICACOES} verificações, de ${MINIMO_ORGAOS} jornais`);
  return {
    id,
    data,
    href: `/tematicas/${id}/`,
    perguntas,
    verificacoes,
    orgaos,
    total: new Set(data.perguntas.flatMap((p) => p.afirmacoes)).size,
    atualizada: new Date(Math.max(...verificacoes.map((v) => +v.data.verificadoEm), ...[data.numeros, data.cronologia].flatMap((x) => (x ? [+x.verificadoEm] : [])))),
  };
}
