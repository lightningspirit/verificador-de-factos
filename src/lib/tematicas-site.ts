import { getCollection } from 'astro:content';
import { montarTematica } from './tematicas';
import { todas } from './verificacoes';

/** As temáticas, da atualizada há menos tempo para a mais antiga. */
export async function todasTematicas() {
  const lista = await todas();
  return (await getCollection('tematicas'))
    .map((t) => montarTematica(t.id, t.data, lista))
    .sort((a, b) => +b.atualizada - +a.atualizada || a.data.titulo.localeCompare(b.data.titulo, 'pt'));
}

export const tematicasDe = async (id: string) => (await todasTematicas()).filter((t) => t.verificacoes.some((v) => v.id === id));
