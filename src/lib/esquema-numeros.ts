// Separado de ./evolucao, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';
import { esquemaVerificacao } from './esquema';

const texto = z.string().trim().min(1);
const fontes = z.array(texto).min(1);
const valores = z.array(z.number().positive()).min(5);
const { verificadoEm, dadosAte, modelo, fontes: listaFontes } = esquemaVerificacao.shape;

type Anos = { inicio?: number; valores: number[] };
/** Os anos em que as duas séries de um grupo têm dados: o primeiro e quantos são. */
const anosComuns = (g: { inicio: number; series: Anos[] }, grupo: number) => {
  const [a, b] = g.series.slice(2 * grupo, 2 * grupo + 2).map((s) => ({ de: s.inicio ?? g.inicio, ate: (s.inicio ?? g.inicio) + s.valores.length - 1 }));
  const de = Math.max(a.de, b.de);
  return { de, quantos: Math.min(a.ate, b.ate) - de + 1 };
};
const ultimoAno = (g: { inicio: number; series: { inicio?: number; valores: number[] }[] }) =>
  Math.max(...g.series.map((s) => (s.inicio ?? g.inicio) + s.valores.length - 1));

export const esquemaGrafico = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/),
    titulo: texto.max(90),
    /** O que se vê no gráfico, sem dizer a causa. */
    leitura: texto.max(360),
    /** `indice` compara a subida desde um ano à escolha. Os outros mostram o valor de cada ano. */
    tipo: z.enum(['indice', 'percentagem', 'numero', 'decimal']),
    unidade: texto.max(80),
    /** Primeiro ano do gráfico. */
    inicio: z.int().min(1700),
    /** Só num índice: o ano que vale 100 ao abrir a página. */
    base: z.int().optional(),
    /** Outros anos em que o gráfico pode começar. Não se usa num índice, que já tem a escolha da base. */
    vistas: z.array(z.int()).min(1).max(4).optional(),
    /** Datas assinaladas no gráfico, com número. Não dizem que uma coisa causou a outra. */
    marcos: z.array(z.strictObject({ ano: z.int(), nome: texto.max(70) })).min(1).max(6).optional(),
    /** A primeira série é a principal. */
    series: z
      .array(
        z.strictObject({
          id: z.string().regex(/^[a-z0-9-]+$/),
          nome: texto.max(50),
          /** Primeiro ano de `valores`, se a série não começa com o gráfico ou não acaba com as outras. */
          inicio: z.int().optional(),
          /** Anos soltos antes de `inicio`, como `[ano, valor]`, quando não há um valor por ano. */
          antes: z.array(z.tuple([z.int(), z.number().positive()])).min(1).optional(),
          valores,
          /** Num gráfico com `grupos`: a frase escrita por cima da linha. Diz o que a linha mede, sem precisar da legenda. */
          rotulo: texto.max(45).optional(),
          /** O número absoluto por trás de uma percentagem, como «165 mortes». Um valor por cada ano de `valores`. */
          detalhe: z.strictObject({ nome: texto.max(30), valores }).optional(),
        }),
      )
      .min(1),
    /**
     * Compara dois grupos nas mesmas duas medidas, com quatro linhas: as duas primeiras séries são do primeiro grupo.
     * A `taxa` não se desenha. Tem um valor por cada ano em que as duas séries do grupo têm dados.
     */
    grupos: z.array(z.strictObject({ nome: texto.max(40), taxa: z.strictObject({ nome: texto.max(50), valores }) })).length(2).optional(),
    /** Com muitas séries, o leitor escolhe uma para comparar com a principal. É a que vem escolhida ao abrir. */
    comparar: texto.optional(),
    nota: texto.max(420),
    fontes,
  })
  .superRefine((g, ctx) => {
    const erro = (message: string) => ctx.addIssue({ code: 'custom', message: `Gráfico «${g.id}»: ${message}` });
    const ids = g.series.map((s) => s.id);
    const proprias = g.series.filter((s) => s.inicio !== undefined);
    const comuns = g.series.filter((s) => s.inicio === undefined);
    const fim = ultimoAno(g);
    const anos = fim - g.inicio + 1;
    if (new Set(ids).size !== ids.length) erro('há séries com o mesmo id');
    if (comuns.some((s) => s.valores.length !== comuns[0].valores.length)) erro('as séries não têm todas o mesmo número de anos');
    if ((g.tipo === 'indice') !== (g.base !== undefined)) erro('só um índice tem ano de base, e precisa dele');
    if (g.base !== undefined && (g.base < g.inicio || g.base > g.inicio + anos - 4)) erro('o ano de base não está nos dados');
    if (g.tipo === 'indice' && (proprias.length > 0 || g.vistas)) erro('num índice, todas as séries têm os mesmos anos');
    if (Math.min(...g.series.map((s) => s.antes?.[0][0] ?? s.inicio ?? g.inicio)) !== g.inicio) erro('nenhuma série começa no primeiro ano do gráfico');
    for (const s of g.series) {
      const soltos = (s.antes ?? []).map(([ano]) => ano);
      if (soltos.some((ano, i) => ano >= (s.inicio ?? g.inicio) || ano <= (soltos[i - 1] ?? g.inicio - 1))) erro(`os anos soltos da série «${s.id}» não estão por ordem, antes do início dela`);
    }
    if (g.vistas?.some((a) => a <= g.inicio || a > fim - 4)) erro('há uma vista fora dos dados');
    if (g.marcos?.some((m, i, l) => m.ano < g.inicio || m.ano > fim || m.ano <= (l[i - 1]?.ano ?? 0))) erro('os marcos não estão por ordem, dentro dos dados');
    if (g.comparar !== undefined && !ids.slice(1).includes(g.comparar)) erro(`a série «${g.comparar}» não existe`);
    if (g.comparar === undefined && !g.grupos && g.series.length > 3) erro('com mais de três séries, indique qual se compara');
    if (g.series.some((s) => s.detalhe && s.detalhe.valores.length !== s.valores.length)) erro('um detalhe não tem um valor por cada ano da série');
    if (g.series.some((s) => s.rotulo) && !g.grupos) erro('só um gráfico com grupos tem rótulos nas linhas');
    if (g.grupos) {
      if (g.series.length !== 4 || g.tipo === 'indice' || g.comparar !== undefined || g.vistas || g.series.some((s) => s.antes)) erro('dois grupos precisam de quatro séries, sem índice, comparação, vistas nem anos soltos');
      else if (g.series.some((s) => !s.rotulo)) erro('com grupos, cada série precisa de um rótulo');
      else if (g.grupos.some((x, i) => x.taxa.valores.length !== anosComuns(g, i).quantos)) erro('a taxa de um grupo tem um valor por cada ano comum às duas séries');
    }
  })
  // A partir daqui, todas as séries têm uma casa por ano. Um ano sem dados fica a null.
  .transform((g) => {
    const casas = (inicio: number, lista: number[], antes: [number, number][] = []) => {
      const valores: (number | null)[] = Array(ultimoAno(g) - g.inicio + 1).fill(null);
      for (const [ano, valor] of antes) valores[ano - g.inicio] = valor;
      lista.forEach((valor, i) => (valores[inicio - g.inicio + i] = valor));
      return valores;
    };
    return {
      ...g,
      series: g.series.map(({ inicio = g.inicio, antes = [], ...s }) => ({
        ...s,
        valores: casas(inicio, s.valores, antes),
        detalhe: s.detalhe && { ...s.detalhe, valores: casas(inicio, s.detalhe.valores) },
      })),
      grupos: g.grupos?.map((x, i) => ({ ...x, taxa: { ...x.taxa, valores: casas(anosComuns(g, i).de, x.taxa.valores) } })),
    };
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
