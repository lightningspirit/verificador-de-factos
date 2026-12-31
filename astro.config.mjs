import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { SITE } from './src/config.ts';
import { redirecionamentos } from './src/lib/temas.ts';

// O cabeçalho cobre também o RSS e os outros ficheiros, onde não há etiqueta <meta>.
// Não use robots.txt para isto: sem ler a página, o motor de busca não vê o pedido.
const naoIndexar = {
  name: 'nao-indexar',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (SITE.indexar) return;
      const ficheiro = new URL('_headers', dir);
      const texto = await readFile(ficheiro, 'utf8');
      if (!texto.startsWith('/*\n')) throw new Error('public/_headers tem de começar pela regra /*');
      await writeFile(ficheiro, texto.replace('/*\n', '/*\n  X-Robots-Tag: noindex\n'));
    },
  },
};

// Os endereços /verificacoes/<id>/ já foram partilhados e são os que o browser do leitor guarda.
const enderecosAntigos = {
  name: 'enderecos-antigos',
  hooks: {
    'astro:build:done': ({ dir, pages }) =>
      writeFile(new URL('_redirects', dir), redirecionamentos(pages.map((p) => p.pathname))),
  },
};

export default defineConfig({
  integrations: [naoIndexar, enderecosAntigos],
  site: SITE.url,
  output: 'static',
  trailingSlash: 'always',
  // Nada em linha: a política de segurança em public/_headers só aceita ficheiros do próprio site.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
