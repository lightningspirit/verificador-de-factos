import { z } from 'astro/zod';
import { quemDisse } from './autoria';
import { esquemaCronologia, esquemaCronologiaAssuntos } from './esquema-cronologia';
import { esquemaVerificacao } from './esquema';
import { esquemaIntensidade, fontesIntensidade } from './esquema-intensidade';
import { esquemaNascimento } from './esquema-nascimento';
import { esquemaGrafico } from './esquema-numeros';
import { esquemaPaises } from './esquema-paises';
import type { Item } from './verificacoes';

const texto = z.string().trim().min(1);
const { tema, verificadoEm, dadosAte, modelo, versaoMetodo, limites, fontes, correcoes } = esquemaVerificacao.shape;
const comFontes = z.strictObject({ texto, fontes: z.array(texto).min(1) });
const contexto = z.strictObject({ texto: texto.max(400), fontes: z.array(texto).default([]) });

/** Um mito é uma ideia que circula sem autor nem data. Tem uma classificação e não tem índice. */
export const esquemaMito = z
  .strictObject({
    pergunta: texto.max(90).endsWith('?', 'O título é uma pergunta: não dá a conclusão'),
    ideia: texto.max(140),
    tema,
    verificadoEm,
    dadosAte,
    classificacao: esquemaVerificacao.shape.afirmacoes.element.shape.classificacao,
    /** Porque é esta a classificação, e não outra. */
    motivo: texto.max(240),
    resposta: texto.max(320),
    provas: z.array(comFontes).min(2),
    verdade: contexto,
    origem: contexto,
    /** Infografia interativa: quem é cidadão ao nascer, em cada país. Só no mito da nacionalidade. */
    nascimento: esquemaNascimento.optional(),
    /** Cronologia interativa: marcos por data, com filtros por país (ida à Lua) ou por assunto (vacinas). */
    cronologia: z.union([esquemaCronologia, esquemaCronologiaAssuntos]).optional(),
    /** Infografia interativa: a intensidade de cada fonte de radiação. Só no mito do 5G. */
    intensidade: esquemaIntensidade.optional(),
    /** Gráfico interativo com valores por ano, no formato dos gráficos das temáticas. */
    grafico: esquemaGrafico.optional(),
    /** Barras que comparam países num só ano, em euros e com o poder de compra. Só no mito dos salários. */
    paises: esquemaPaises.optional(),
    /** Afirmações já verificadas sobre a mesma ideia, como `<id da verificação>#<número>`. */
    afirmacoes: z.array(z.string().regex(/^[a-z0-9-]+#[1-9]\d*$/, 'Use <id da verificação>#<número da afirmação>')).default([]),
    modelo,
    versaoMetodo,
    limites,
    fontes,
    correcoes,
  })
  .superRefine((m, ctx) => {
    const ids = m.fontes.map((f) => f.id);
    const usadas = [...m.provas.flatMap((p) => p.fontes), ...m.verdade.fontes, ...m.origem.fontes, ...(m.nascimento?.paises.flatMap((p) => p.fontes) ?? []), ...(m.cronologia?.marcos.flatMap((c) => c.fontes) ?? []), ...(m.intensidade ? fontesIntensidade(m.intensidade) : []), ...(m.grafico?.fontes ?? []), ...(m.paises?.fontes ?? [])];
    const erro = (message: string) => ctx.addIssue({ code: 'custom', path: ['fontes'], message });
    if (new Set(ids).size !== ids.length) erro('Há fontes com o mesmo id');
    for (const id of usadas) if (!ids.includes(id)) erro(`A fonte «${id}» não existe`);
    for (const id of ids) if (!usadas.includes(id)) erro(`A fonte «${id}» não é usada`);
    if (!m.fontes.some((f) => f.tipo === 'primaria')) erro('Um mito precisa de pelo menos uma fonte primária');
    if (m.grafico && !m.fontes.some((f) => f.tipo === 'primaria' && m.grafico!.fontes.includes(f.id))) erro('O gráfico precisa de uma fonte primária');
  });
export type Mito = z.infer<typeof esquemaMito>;

export function montarMito(id: string, data: Mito, lista: readonly Item[]) {
  const posicao = new Map(lista.map((v, i) => [v.id, i]));
  const afirmacoes = data.afirmacoes
    .map((ref) => {
      const [idV, n] = ref.split('#');
      const i = posicao.get(idV) ?? -1;
      const a = lista[i]?.data.afirmacoes[Number(n) - 1];
      if (!a) throw new Error(`Mito «${id}»: a afirmação «${ref}» não existe`);
      return { ...a, i, n: Number(n), v: lista[i], href: `${lista[i].href}#afirmacao-${n}`, pessoa: quemDisse(lista[i].data, a) };
    })
    .sort((a, b) => a.i - b.i || a.n - b.n);
  return { id, data, href: `/mitos/${id}/`, afirmacoes };
}
