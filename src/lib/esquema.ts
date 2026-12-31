import { z } from 'astro/zod';
import { CLASSIFICACOES } from './indice';
import { temaValido } from './temas';

const texto = z.string().trim().min(1);
const data = z.coerce.date();
const link = z.url({ protocol: /^https?$/ });

export const esquemaVerificacao = z
  .strictObject({
    titulo: texto.max(120),
    tema: texto.refine(temaValido, 'Escolha outro tema: este não pode ser usado como endereço'),
    verificadoEm: data,
    resumo: texto.max(600),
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
    afirmacoes: z
      .array(
        z.strictObject({
          texto: texto.max(200, 'Citação longa: resuma ou encurte a afirmação'),
          autor: texto.max(60).optional(),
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
    v.afirmacoes.forEach((a, i) => {
      if (a.classificacao !== 'nao-verificavel' && a.fontes.length === 0)
        erro(['afirmacoes', i, 'fontes'], 'Uma afirmação classificada precisa de pelo menos uma fonte');
      for (const id of a.fontes) if (!ids.includes(id)) erro(['afirmacoes', i, 'fontes'], `A fonte «${id}» não existe`);
    });
  });
export type Verificacao = z.infer<typeof esquemaVerificacao>;
