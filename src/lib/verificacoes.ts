import { getCollection } from 'astro:content';
import { calcularIndice } from './indice';

export async function todas() {
  const lista = await getCollection('verificacoes');
  return lista
    .map((v) => ({ ...v, resultado: calcularIndice(v.data.afirmacoes), href: `/verificacoes/${v.id}/` }))
    .sort(
      (a, b) =>
        +b.data.verificadoEm - +a.data.verificadoEm ||
        +b.data.artigo.publicadoEm - +a.data.artigo.publicadoEm ||
        a.id.localeCompare(b.id),
    );
}

export const dataLonga = (d: Date) =>
  d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const dataISO = (d: Date) => d.toISOString().slice(0, 10);
