import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import config from '../astro.config.mjs';

// O Cloudflare aplica estas regras também às respostas 404. Com um ano de cache, um CSS pedido
// a meio de uma publicação ficava em falta no browser do leitor, mesmo depois de recarregar.
test('só os tipos de letra ficam em cache sem nova confirmação', () => {
  const regras = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
    .split(/\n(?=\S)/)
    .filter((r) => r.includes('Cache-Control'))
    .map((r) => r.split('\n')[0]);
  expect(regras).toEqual(['/_astro/*.woff2']);
});

test('o CSS tem o mesmo nome em todas as publicações', () => {
  for (const ambiente of ['prerender', 'client']) {
    const nome = config.vite?.environments?.[ambiente]?.build?.rolldownOptions?.output as any;
    expect(nome.assetFileNames({ names: ['Base.css'] })).toBe('_astro/[name][extname]');
    expect(nome.assetFileNames({ names: ['letra.woff2'] })).toContain('[hash]');
  }
});
