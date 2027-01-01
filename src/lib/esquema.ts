import { z } from 'astro/zod';
import { CLASSIFICACOES } from './indice';
import { temaValido } from './temas';

const texto = z.string().trim().min(1);
const data = z.coerce.date();
const link = z.url({ protocol: /^https?$/ });
// Nenhum político aparece com o partido: a regra é igual para todos.
const PARTIDO = /(?<![\p{L}])(PS|PSD|CDS(-PP)?|PCP|BE|PAN|IL|JPP|AD|CDU|Chega|Livre|Bloco de Esquerda|Iniciativa Liberal|Partido \p{Lu}\p{L}+)(?![\p{L}])/u;

export const esquemaVerificacao = z
  .strictObject({
    titulo: texto.max(120),
    tema: texto.refine(temaValido, 'Escolha outro tema: este não pode ser usado como endereço'),
    verificadoEm: data,
    resumo: texto.max(600),
    manchete: z.boolean().default(false),
    artigo: z.strictObject({
      titulo: texto,
      autor: texto,
      orgao: texto,
      publicadoEm: data,
      url: link,
    }),
    modelo: z.strictObject({ nome: texto, id: z.string().regex(/^[a-z0-9][a-z0-9.-]*\d[a-z0-9.-]*$/, 'Indique o identificador exato do modelo, com a versão') }),
    versaoMetodo: texto,
    acesso: z.strictObject({ tipo: z.enum(['integral', 'parcial']), nota: texto }),
    dadosAte: data,
    limites: z.array(texto).min(1),
    pessoas: z
      .array(
        z.strictObject({
          nome: texto.max(60),
          cargo: texto.max(60).refine((c) => !PARTIDO.test(c), 'Indique o cargo sem o partido').optional(),
          data: data.optional(),
        }),
      )
      .optional(),
    afirmacoes: z
      .array(
        z.strictObject({
          texto: texto.max(200, 'Citação longa: resuma ou encurte a afirmação'),
          autor: texto.max(60).optional(),
          citado: texto.max(60).optional(),
          classificacao: z.enum(CLASSIFICACOES),
          explicacao: texto,
          fontes: z.array(texto).default([]),
          central: z.boolean().default(false),
          destaque: z.boolean().default(false),
        }),
      )
      .min(1),
    fontes: z
      .array(
        z.strictObject({
          id: texto,
          titulo: texto,
          entidade: texto,
          data: texto.optional(),
          url: link,
          tipo: z.enum(['primaria', 'secundaria']),
        }),
      )
      .min(1),
    correcoes: z.array(z.strictObject({ data, descricao: texto })).default([]),
  })
  .superRefine((v, ctx) => {
    const ids = v.fontes.map((f) => f.id);
    const erro = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
    if (new Set(ids).size !== ids.length) erro(['fontes'], 'Há fontes com o mesmo id');
    const usadas = new Set(v.afirmacoes.flatMap((a) => a.fontes));
    ids.forEach((id, i) => usadas.has(id) || erro(['fontes', i], `A fonte «${id}» não é usada em nenhuma afirmação`));
    const nomes = (v.pessoas ?? []).map((p) => p.nome);
    if (new Set(nomes).size !== nomes.length) erro(['pessoas'], 'Há pessoas com o mesmo nome');
    const ditas = new Set(v.afirmacoes.flatMap((a) => [a.autor, a.citado]));
    nomes.forEach((n, i) => ditas.has(n) || erro(['pessoas', i], `«${n}» não é autor de nenhuma afirmação`));
    v.afirmacoes.forEach((a, i) => {
      if (a.autor && a.citado) erro(['afirmacoes', i, 'citado'], 'Use autor ou citado, não os dois');
      const quem = a.autor ?? a.citado;
      if (quem && !nomes.includes(quem)) erro(['afirmacoes', i], `«${quem}» não está em pessoas`);
      if (a.classificacao !== 'nao-verificavel' && a.fontes.length === 0)
        erro(['afirmacoes', i, 'fontes'], 'Uma afirmação classificada precisa de pelo menos uma fonte');
      for (const id of a.fontes) if (!ids.includes(id)) erro(['afirmacoes', i, 'fontes'], `A fonte «${id}» não existe`);
    });
  });
export type Verificacao = z.infer<typeof esquemaVerificacao>;
