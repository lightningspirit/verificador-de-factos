/** Uma página do mapa. Sem uma data certa, `alterado` fica vazio: a Google deixa de confiar em datas erradas. */
export interface Entrada {
  href: string;
  alterado?: Date;
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** A Google ignora `priority` e `changefreq`, por isso não estão aqui. */
export const sitemap = (entradas: readonly Entrada[], site: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entradas
    .map(({ href, alterado }) => `<url><loc>${xml(new URL(href, site).href)}</loc>${alterado ? `<lastmod>${alterado.toISOString().slice(0, 10)}</lastmod>` : ''}</url>\n`)
    .join('')}</urlset>\n`;
