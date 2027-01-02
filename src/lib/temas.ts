/** Primeiro segmento de endereços que já são do site. Uma categoria não os pode usar. */
const RESERVADOS = ['404', 'afirmacoes', 'glossario', 'guardados', 'metodo', 'mitos', 'noticias', 'pagefind', 'pagina', 'partilha', 'pesquisa', 'tematicas', 'verificacoes'];

export const slugTema = (tema: string) =>
  tema
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const temaValido = (tema: string) => slugTema(tema) !== '' && !RESERVADOS.includes(slugTema(tema));

export interface Categoria {
  nome: string;
  slug: string;
  total: number;
}

export function categorias(temas: readonly string[]): Categoria[] {
  const porSlug = new Map<string, Categoria>();
  for (const nome of temas) {
    const slug = slugTema(nome);
    const c = porSlug.get(slug);
    if (c && c.nome !== nome) throw new Error(`Os temas «${c.nome}» e «${nome}» têm o mesmo endereço. Use uma só grafia.`);
    if (c) c.total++;
    else porSlug.set(slug, { nome, slug, total: 1 });
  }
  return [...porSlug.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
}

/**
 * Conteúdo de `_redirects`: /verificacoes/<id>/ leva sempre ao endereço atual do artigo.
 * É 302 porque o destino muda se o tema do artigo mudar.
 * As páginas seguintes da lista estavam em /pagina/<n>/ e passaram para /noticias/.
 * A regra com * fica no fim: o Cloudflare conta como dinâmicas todas as regras a partir dela, e só aceita 100.
 */
export const redirecionamentos = (paginas: readonly string[]) =>
  paginas
    .map((p) => p.split('/').filter(Boolean))
    .filter((s) => s.length === 2 && !RESERVADOS.includes(s[0]))
    .flatMap(([tema, id]) => ['', '/'].map((fim) => `/verificacoes/${id}${fim} /${tema}/${id}/ 302\n`))
    .join('') + '/pagina/* /noticias/pagina/:splat 302\n';
