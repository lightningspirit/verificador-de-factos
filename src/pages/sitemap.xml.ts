import type { APIContext } from 'astro';
import { alteradoEm } from '../lib/dados';
import { glossario } from '../lib/glossario-site';
import { todosMitos } from '../lib/mitos-site';
import { sitemap } from '../lib/sitemap';
import { categorias } from '../lib/temas';
import { todasTematicas } from '../lib/tematicas-site';
import { todas } from '../lib/verificacoes';

// Ficam de fora as páginas 2 e seguintes das listas, que os motores de busca encontram pelos links,
// e as que pedem para não ser indexadas (pesquisa, guardados e 404). O teste em e2e/ compara com dist/.
export async function GET({ site }: APIContext) {
  const lista = await todas();
  const entradas = [
    ...['/', '/noticias/', '/afirmacoes/', '/tematicas/', '/mitos/', '/glossario/', '/metodo/'].map((href) => ({ href })),
    ...categorias(lista.map((v) => v.data.tema)).map((c) => ({ href: `/${c.slug}/` })),
    ...(await todasTematicas()).map((t) => ({ href: t.href, alterado: t.atualizada })),
    ...(await todosMitos()).map((m) => ({ href: m.href, alterado: alteradoEm(m.data) })),
    ...lista.map((v) => ({ href: v.href, alterado: alteradoEm(v.data) })),
    ...(await glossario()).map((t) => ({ href: t.href })),
  ];
  return new Response(sitemap(entradas, site!.href));
}
