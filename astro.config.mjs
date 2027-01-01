import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import * as pagefind from 'pagefind';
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

// O leitor pesquisa neste índice sem servidor. Os dados vêm de src/pages/pesquisa.json.ts.
const pesquisa = {
  name: 'pesquisa',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const verificar = ({ errors, ...resto }) => {
        if (errors.length) throw new Error(`Pagefind: ${errors.join('; ')}`);
        return resto;
      };
      const dados = new URL('pesquisa.json', dir);
      const registos = JSON.parse(await readFile(dados, 'utf8'));
      const { index } = verificar(await pagefind.createIndex({ forceLanguage: 'pt' }));
      for (const { url, conteudo, titulo, filtros } of registos) {
        verificar(
          await index.addCustomRecord({
            url,
            content: conteudo,
            language: 'pt',
            meta: { title: titulo },
            filters: Object.fromEntries(Object.entries(filtros).map(([k, v]) => [k, [v]])),
          }),
        );
      }
      const { files } = verificar(await index.getFiles());
      // A interface é nossa: não publicamos a do Pagefind.
      for (const { path, content } of files.filter((f) => !/pagefind-(.*ui|highlight)\./.test(f.path))) {
        const destino = fileURLToPath(new URL(`pagefind/${path}`, dir));
        await mkdir(dirname(destino), { recursive: true });
        await writeFile(destino, content);
      }
      await pagefind.close();
      await rm(dados);
      logger.info(`${registos.length} registos no índice de pesquisa`);
    },
  },
};

// O CSS tem um nome fixo. Durante uma publicação, a página pode vir de uma versão e o CSS de outra:
// com um hash no nome, o pedido dava 404 e a página ficava sem estilos.
const nomes = {
  build: {
    rolldownOptions: {
      output: {
        assetFileNames: ({ names }) =>
          names.some((n) => n.endsWith('.css')) ? '_astro/[name][extname]' : '_astro/[name].[hash][extname]',
      },
    },
  },
};

export default defineConfig({
  integrations: [naoIndexar, enderecosAntigos, pesquisa],
  site: SITE.url,
  output: 'static',
  trailingSlash: 'always',
  // Nada em linha: a política de segurança em public/_headers só aceita ficheiros do próprio site.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 }, environments: { prerender: nomes, client: nomes } },
});
