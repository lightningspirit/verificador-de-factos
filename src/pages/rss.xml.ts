import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config';
import { todas } from '../lib/verificacoes';

export async function GET(context: APIContext) {
  return rss({
    title: SITE.nome,
    description: SITE.lema,
    site: context.site!,
    // O feed segue a data da verificação, para que uma verificação nova de um artigo antigo apareça primeiro.
    items: (await todas()).sort((a, b) => +b.data.verificadoEm - +a.data.verificadoEm).map((v) => ({
      title: v.data.titulo,
      description: v.data.resumo,
      pubDate: v.data.verificadoEm,
      link: v.href,
    })),
    customData: '<language>pt-PT</language>',
  });
}
