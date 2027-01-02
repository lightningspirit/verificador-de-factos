// Separado de ./paises, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';

const texto = z.string().trim().min(1);
const fontes = z.array(texto).min(1);
const valores = { euros: z.int().positive(), /** Em euros, aos preços médios da União. */ poder: z.int().positive() };

/** Compara países num só ano, em duas medidas: em euros e com o poder de compra. */
export const esquemaPaises = z
  .strictObject({
    titulo: texto.max(90).endsWith('?', 'O título é uma pergunta: não dá a conclusão'),
    intro: texto.max(320),
    ano: z.int().min(1990),
    /** O país de que a página trata. */
    base: texto,
    media: z.strictObject({ nome: texto.max(40), ...valores }),
    /** `essencial`: aparece antes de o leitor abrir a lista inteira. */
    lista: z.array(z.strictObject({ nome: texto.max(40), ...valores, essencial: z.boolean().default(false) })).min(5),
    /** O que é cada medida, que países se veem logo e o que falta. */
    nota: texto.max(500),
    fontes,
  })
  .superRefine((d, ctx) => {
    const erro = (campo: string, message: string) => ctx.addIssue({ code: 'custom', path: [campo], message });
    const nomes = d.lista.map((p) => p.nome);
    if (new Set(nomes).size !== nomes.length) erro('lista', 'Há países repetidos');
    const essenciais = d.lista.filter((p) => p.essencial);
    if (essenciais.length < 4 || essenciais.length > 10) erro('lista', 'Os países essenciais são entre 4 e 10');
    if (!essenciais.some((p) => p.nome === d.base)) erro('base', `«${d.base}» tem de estar na lista, como essencial`);
  });
export type Paises = z.infer<typeof esquemaPaises>;
