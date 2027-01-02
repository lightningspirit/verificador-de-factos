import { readdirSync, readFileSync } from 'node:fs';
import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

/** Qualquer teste falha se a página tiver um erro de JavaScript, um aviso de erro na consola ou um ficheiro do site em falta. */
export const test = base.extend<{ semErros: void }>({
  semErros: [
    async ({ page, baseURL }, usar) => {
      const erros: string[] = [];
      page.on('pageerror', (e) => erros.push(`JavaScript: ${e.message}`));
      page.on('console', (m) => m.type() === 'error' && erros.push(`Consola: ${m.text()}`));
      page.on('response', (r) => r.url().startsWith(baseURL!) && r.status() >= 400 && erros.push(`${r.status()}: ${r.url()}`));
      await usar();
      base.expect(erros).toEqual([]);
    },
    { auto: true },
  ],
});

export const dist = new URL('../dist/', import.meta.url);
export const paginas = readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('index.html'))
  .sort()
  .map((f) => ({ link: `/${f.replaceAll('\\', '/').slice(0, -'index.html'.length)}`, html: readFileSync(new URL(f, dist), 'utf8') }));

/** Link da primeira página gerada que tem este texto no HTML. Assim, os testes não dependem de um artigo. */
export function paginaCom(texto: string, prefixo = '/') {
  const p = paginas.find(({ link, html }) => link.startsWith(prefixo) && html.includes(texto));
  if (!p) throw new Error(`Nenhuma página em dist/ tem «${texto}». Corra antes «npm run build».`);
  return p.link;
}
/** Primeira página dentro de uma secção, como um mito ou um termo. */
export const primeiraEm = (seccao: string) => {
  const p = paginas.find(({ link }) => link.startsWith(seccao) && link !== seccao);
  if (!p) throw new Error(`Nenhuma página em ${seccao}`);
  return p.link;
};
