// Um PNG por site, com o nome do domínio: src/assets/favicons/<domínio>.png.
// «no-inline» evita URLs data:, que o CSP recusa. Os ícones são servidos por este site.
const ficheiros = import.meta.glob<string>('../assets/favicons/*.png', { query: '?url&no-inline', import: 'default', eager: true });

/** Devolve undefined se não houver ícone para o site do artigo. */
export const favicon = (url: string): string | undefined =>
  ficheiros[`../assets/favicons/${new URL(url).hostname.replace(/^www\./, '')}.png`];
