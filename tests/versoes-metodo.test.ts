import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VERSAO_METODO } from '../src/config';
import { VERSOES_METODO } from '../src/lib/versoes-metodo';

const versoes = VERSOES_METODO.map((v) => v.versao);

it('o registo do método vai da versão mais recente para a mais antiga, sem repetir', () => {
  const ordenadas = [...new Set(versoes)].sort((a, b) => b.localeCompare(a, 'pt', { numeric: true }));
  expect(versoes).toEqual(ordenadas);
  const datas = VERSOES_METODO.map((v) => v.data);
  expect(datas).toEqual([...datas].sort().reverse());
  expect(VERSAO_METODO).toBe(versoes[0]);
});

it('todas as versões indicadas nas páginas estão no registo', () => {
  const usadas = ['verificacoes', 'mitos'].flatMap((pasta) =>
    readdirSync(`src/content/${pasta}`).map((f) => /^versaoMetodo: *['"]?([\d.]+)/m.exec(readFileSync(`src/content/${pasta}/${f}`, 'utf8'))?.[1]),
  );
  expect([...new Set(usadas)].filter((v) => !versoes.includes(v!))).toEqual([]);
});
