import type { Item } from './verificacoes';
import type { Classificacao } from './indice';

/** As categorias da homepage, por ordem e duas por linha: use um número par. */
export const CATEGORIAS_CAPA = ['Economia', 'Habitação', 'Saúde', 'Ciência', 'Imigração', 'Ambiente', 'Transportes', 'Energia'];
const ULTIMAS = 4;
const POR_CATEGORIA = 3;

const PESO: Record<Classificacao, number> = { incorreta: 0, enganadora: 1, desatualizada: 2, confirmada: 3, 'nao-verificavel': 4 };

/**
 * A manchete é a verificação com `manchete: true` verificada há menos tempo.
 * Com a mesma data, vale a ordem da lista. Sem nenhuma marcada, é a primeira com índice.
 */
export const escolherManchete = (lista: readonly Item[]): Item | undefined =>
  lista.filter((v) => v.data.manchete).sort((a, b) => +b.data.verificadoEm - +a.data.verificadoEm)[0] ??
  lista.find((v) => v.resultado.indice !== null) ??
  lista[0];

/** Reparte as verificações pela homepage. Nenhuma aparece duas vezes. A lista não pode estar vazia. */
export function montarCapa(lista: readonly Item[]) {
  const destaque = escolherManchete(lista);
  if (!destaque) throw new Error('Não há verificações para a homepage');
  const resto = lista.filter((v) => v !== destaque);
  const ultimas = resto.slice(0, ULTIMAS);
  const livres = resto.slice(ULTIMAS);
  // Uma categoria sem verificações por mostrar não aparece.
  const seccoes = CATEGORIAS_CAPA.flatMap((nome) => {
    const itens = livres.filter((v) => v.data.tema === nome).slice(0, POR_CATEGORIA);
    const total = lista.filter((v) => v.data.tema === nome).length;
    return itens.length > 0 ? [{ nome, href: itens[0].hrefTema, total, itens }] : [];
  });
  const pontos = destaque.data.afirmacoes
    .map((a, i) => ({ ...a, href: `${destaque.href}#afirmacao-${i + 1}` }))
    .sort((a, b) => PESO[a.classificacao] - PESO[b.classificacao])
    .slice(0, 3);
  return { destaque, pontos, ultimas, seccoes };
}
