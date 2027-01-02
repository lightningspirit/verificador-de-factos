// Separado de ./evolucao, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';
import { esquemaVerificacao } from './esquema';

const texto = z.string().trim().min(1);
const fontes = z.array(texto).min(1);
const valores = z.array(z.number().positive()).min(5);
const { verificadoEm, dadosAte, modelo, fontes: listaFontes } = esquemaVerificacao.shape;

export const esquemaGrafico = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/),
    titulo: texto.max(90),
    /** O que se vê no gráfico, sem dizer a causa. */
    leitura: texto.max(360),
    /** `indice` compara a subida desde um ano à escolha. Os outros mostram o valor de cada ano. */
    tipo: z.enum(['indice', 'percentagem', 'numero']),
    unidade: texto.max(80),
    /** Primeiro ano das séries. */
    inicio: z.int().min(1900),
    /** Só num índice: o ano que vale 100 ao abrir a página. */
    base: z.int().optional(),
    /** A primeira série é a principal. */
    series: z
      .array(
        z.strictObject({
          id: z.string().regex(/^[a-z0-9-]+$/),
          nome: texto.max(50),
          valores,
          /** Só se a série acaba antes das outras: o último ano com dados. */
          ate: z.int().optional(),
          /** O número absoluto por trás de uma percentagem, como «165 mortes». */
          detalhe: z.strictObject({ nome: texto.max(30), valores }).optional(),
        }),
      )
      .min(1),
    /** Compara dois grupos nas mesmas duas medidas, com quatro linhas: as duas primeiras séries são do primeiro grupo. */
    grupos: z.array(z.strictObject({ nome: texto.max(40), /** Um valor por ano que não se desenha. */ taxa: z.strictObject({ nome: texto.max(50), valores }) })).length(2).optional(),
    /** Com muitas séries, o leitor escolhe uma para comparar com a principal. É a que vem escolhida ao abrir. */
    comparar: texto.optional(),
    nota: texto.max(420),
    fontes,
  })
  .superRefine((g, ctx) => {
    const erro = (message: string) => ctx.addIssue({ code: 'custom', message: `Gráfico «${g.id}»: ${message}` });
    const ids = g.series.map((s) => s.id);
    const anos = Math.max(...g.series.map((s) => s.valores.length));
    if (new Set(ids).size !== ids.length) erro('há séries com o mesmo id');
    if (g.series.some((s) => s.valores.length !== (s.ate === undefined ? anos : s.ate - g.inicio + 1))) erro('as séries não têm todas o mesmo número de anos');
    if (g.series.some((s) => s.detalhe && s.detalhe.valores.length !== s.valores.length)) erro('um detalhe não tem um valor por cada ano da série');
    if (g.grupos && (g.series.length !== 4 || g.tipo === 'indice' || g.comparar !== undefined)) erro('dois grupos precisam de quatro séries, sem índice nem comparação');
    if (g.grupos?.some((x, i) => x.taxa.valores.length !== Math.min(...g.series.slice(2 * i, 2 * i + 2).map((s) => s.valores.length)))) erro('a taxa de um grupo não tem os mesmos anos que as séries');
    if ((g.tipo === 'indice') !== (g.base !== undefined)) erro('só um índice tem ano de base, e precisa dele');
    if (g.base !== undefined && (g.base < g.inicio || g.base > g.inicio + anos - 4)) erro('o ano de base não está nos dados');
    if (g.comparar !== undefined && !ids.slice(1).includes(g.comparar)) erro(`a série «${g.comparar}» não existe`);
    if (g.comparar === undefined && !g.grupos && g.series.length > 3) erro('com mais de três séries, indique qual se compara');
  });
export type Grafico = z.infer<typeof esquemaGrafico>;

const pontos = z.array(z.strictObject({ texto: texto.max(420), fontes })).min(1);

/** Explicações em debate, lado a lado e com a mesma estrutura. A página não escolhe nenhuma. */
const esquemaExplicacoes = z.strictObject({
  titulo: texto.max(90),
  intro: texto.max(320),
  /** Partes de um total, em percentagem. Cada barra mostra uma divisão diferente do mesmo total. */
  partes: z.strictObject({
    titulo: texto.max(90),
    barras: z.array(z.strictObject({ nome: texto.max(80), resto: texto.max(80), valor: z.number().gt(0).lt(100) })).min(1),
    nota: texto.max(420),
    fontes,
  }),
  grupos: z
    .array(
      z.strictObject({
        titulo: texto.max(60),
        /** A ideia como se ouve no debate, sem a julgar. */
        ideia: texto.max(200),
        pontos,
        falta: texto.max(260),
      }),
    )
    .min(2),
});

/** Dados que não vêm de artigos verificados. Ficam separados das afirmações, e cada valor tem fonte. */
export const esquemaNumeros = z
  .strictObject({
    intro: texto.max(320),
    verificadoEm,
    dadosAte,
    modelo,
    graficos: z.array(esquemaGrafico).min(1),
    explicacoes: esquemaExplicacoes.optional(),
    fatores: z
      .strictObject({
        titulo: texto.max(90),
        intro: texto.max(320),
        grupos: z.array(z.strictObject({ titulo: texto.max(40), pontos })).min(2),
      })
      .optional(),
    fontes: listaFontes,
  })
  .superRefine((n, ctx) => {
    const erro = (message: string) => ctx.addIssue({ code: 'custom', path: ['fontes'], message });
    const ids = n.fontes.map((f) => f.id);
    const grupos = [...(n.explicacoes?.grupos ?? []), ...(n.fatores?.grupos ?? [])];
    const usadas = [...n.graficos, ...grupos.flatMap((g) => g.pontos), ...(n.explicacoes ? [n.explicacoes.partes] : [])].flatMap((x) => x.fontes);
    if (new Set(ids).size !== ids.length) erro('Há fontes com o mesmo id');
    if (new Set(n.graficos.map((g) => g.id)).size !== n.graficos.length) erro('Há gráficos com o mesmo id');
    for (const id of usadas) if (!ids.includes(id)) erro(`A fonte «${id}» não existe`);
    for (const id of ids) if (!usadas.includes(id)) erro(`A fonte «${id}» não é usada`);
    for (const g of n.graficos)
      if (!g.fontes.some((id) => n.fontes.find((f) => f.id === id)?.tipo === 'primaria')) erro(`O gráfico «${g.id}» precisa de uma fonte primária`);
  });
