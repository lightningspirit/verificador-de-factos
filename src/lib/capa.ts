import type { Item } from './verificacoes';
import type { Classificacao } from './indice';

/** A verificação em destaque. Muda no pull request de uma verificação que o mereça. */
export const DESTAQUE = 'custo-de-vida-2027-rtp';
/** As categorias da homepage, por ordem. As duas primeiras são maiores. */
export const CATEGORIAS_CAPA = ['Economia', 'Habitação', 'Saúde', 'Imigração', 'Transportes', 'Energia'];

const PESO: Record<Classificacao, number> = { incorreta: 0, enganadora: 1, desatualizada: 2, confirmada: 3, 'nao-verificavel': 4 };

/** Reparte as verificações pela homepage. Nenhuma aparece duas vezes. */
export function montarCapa(lista: readonly Item[]) {
  const destaque = lista.find((v) => v.id === DESTAQUE);
  if (!destaque) throw new Error(`O destaque «${DESTAQUE}» não existe`);
  const resto = lista.filter((v) => v !== destaque);
  const ultimas = resto.slice(0, 4);
  const livres = resto.slice(4);
  const seccoes = CATEGORIAS_CAPA.map((nome, i) => {
    const itens = livres.filter((v) => v.data.tema === nome).slice(0, i < 2 ? 4 : 3);
    if (!itens.length) throw new Error(`A categoria «${nome}» não tem verificações para a homepage`);
    return { nome, href: itens[0].hrefTema, total: lista.filter((v) => v.data.tema === nome).length, itens };
  });
  const pontos = destaque.data.afirmacoes
    .map((a, i) => ({ ...a, href: `${destaque.href}#afirmacao-${i + 1}` }))
    .sort((a, b) => PESO[a.classificacao] - PESO[b.classificacao])
    .slice(0, 3);
  return { destaque, pontos, ultimas, seccoes };
}
