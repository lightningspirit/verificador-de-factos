import type { APIContext } from 'astro';

// Não bloqueia ninguém, nem antes do lançamento: quem não pode ler a página não vê o pedido «noindex».
// Sem este ficheiro, o Cloudflare publica um feito por ele.
export const GET = ({ site }: APIContext) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
