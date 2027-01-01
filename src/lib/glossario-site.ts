import { getCollection } from 'astro:content';
import { conferir, ondeAparece, type Termo } from './glossario';
import { todas } from './verificacoes';

export const todosTermos = async (): Promise<Termo[]> =>
  (await getCollection('glossario')).map((t) => ({ id: t.id, data: t.data, href: `/glossario/${t.id}/` }));

export async function glossario() {
  const lista = await todas();
  const termos = await todosTermos();
  conferir(termos, new Set([...lista, ...(await getCollection('mitos'))].map((v) => v.id)));
  return termos
    .map((t) => ({ ...t, verificacoes: ondeAparece(t, lista) }))
    .sort((a, b) => a.data.termo.localeCompare(b.data.termo, 'pt'))
    .map((t) => {
      if (!t.verificacoes.length) throw new Error(`Glossário: «${t.data.termo}» não aparece em nenhuma verificação`);
      return t;
    });
}
