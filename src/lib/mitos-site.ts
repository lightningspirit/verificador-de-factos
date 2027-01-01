import { getCollection } from 'astro:content';
import { montarMito } from './mitos';
import { todas } from './verificacoes';

/** Os mitos, do verificado há menos tempo para o mais antigo. */
export async function todosMitos() {
  const lista = await todas();
  return (await getCollection('mitos'))
    .map((m) => montarMito(m.id, m.data, lista))
    .sort((a, b) => +b.data.verificadoEm - +a.data.verificadoEm || a.data.pergunta.localeCompare(b.data.pergunta, 'pt'));
}

export const mitosDe = async (id: string) => (await todosMitos()).filter((m) => m.afirmacoes.some((a) => a.v.id === id));
