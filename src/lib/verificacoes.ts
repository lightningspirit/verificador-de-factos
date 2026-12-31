import { getCollection } from 'astro:content';
import { calcularIndice } from './indice';
import { slugTema } from './temas';

export async function todas() {
  const lista = await getCollection('verificacoes');
  return lista
    .map((v) => {
      const hrefTema = `/${slugTema(v.data.tema)}/`;
      return { ...v, resultado: calcularIndice(v.data.afirmacoes), hrefTema, href: `${hrefTema}${v.id}/` };
    })
    .sort(
      (a, b) =>
        +b.data.verificadoEm - +a.data.verificadoEm ||
        +b.data.artigo.publicadoEm - +a.data.artigo.publicadoEm ||
        a.id.localeCompare(b.id),
    );
}

export type Item = Awaited<ReturnType<typeof todas>>[number];

export const dataLonga = (d: Date) =>
  d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dataISO = (d: Date) => d.toISOString().slice(0, 10);
