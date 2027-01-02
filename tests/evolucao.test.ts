import { expect, it } from 'vitest';
import { esquemaNumeros } from '../src/lib/esquema-numeros';
import { anosDoEixo, desenhar, escrever, marcas, variacao } from '../src/lib/evolucao';

it('escreve as variações e os valores como no texto', () => {
  expect([variacao(263.85, 100), variacao(50, 100), variacao(100, 100)]).toEqual(['+164%', '−50%', '0%']);
  expect(escrever('indice', 213.83, 121.74)).toBe('+76%');
  expect(escrever('percentagem', 54.4, 1)).toBe('54,4%');
  expect(escrever('numero', 125708, 1)).toBe('125.708');
  expect(escrever('taxa', 26.1, 1)).toBe('26,1');
  expect(escrever('percentagem', undefined, 1)).toBe('sem dados');
});
it('começa o eixo em zero e passa o valor máximo', () => {
  for (const maximo of [1.4, 92.2, 263.85, 125708]) {
    const m = marcas(maximo);
    expect(m[0]).toBe(0);
    expect(m.at(-1)).toBeGreaterThanOrEqual(maximo);
  }
});
it('num índice, desenha desde o ano de base, com todas as séries no mesmo ponto', () => {
  const d = desenhar('indice', [[50, 100, 200], [10, 40, 20]], 2000, 2001);
  expect(d.pontos.map((p) => p.length)).toEqual([2, 2]);
  expect(d.pontos[0][0]).toEqual(d.pontos[1][0]);
  expect(d.pontos[0][1].y).toBeLessThan(d.pontos[1][1].y);
});
it('uma série mais curta acaba antes do fim do quadro', () => {
  const { pontos } = desenhar('percentagem', [[10, 20, 30], [10, 20]], 2000, 2000);
  expect(pontos.map((p) => p.at(-1)!.x)).toEqual([100, 50]);
});
it('escreve sempre o primeiro e o último ano', () => {
  const anos = anosDoEixo(1995, 2025);
  expect([anos[0], anos.at(-1)]).toEqual([1995, 2025]);
  expect(anosDoEixo(2019, 2025)).toEqual([2019, 2021, 2023, 2025]);
  expect(anosDoEixo(2019, 2024)).toEqual([2019, 2022, 2024]);
});

const fonte = (id: string, tipo = 'primaria') => ({ id, entidade: 'INE', titulo: 'T', url: 'https://www.ine.pt/', tipo });
const grafico = { id: 'g', titulo: 'T', leitura: 'L', tipo: 'indice', unidade: 'U', inicio: 2000, base: 2000, series: [{ id: 's', nome: 'S', valores: [1, 2, 3, 4, 5] }], nota: 'N', fontes: ['a'] };
const explicacao = { titulo: 'E', ideia: 'I', pontos: [{ texto: 'P', fontes: ['b'] }], falta: 'F' };
const numeros = (muda: object = {}) => ({
  intro: 'I', verificadoEm: new Date('2027-01-01'), dadosAte: new Date('2025-12-31'), modelo: { nome: 'Modelo 1', id: 'modelo-1' }, graficos: [grafico],
  explicacoes: { titulo: 'T', intro: 'I', partes: { titulo: 'P', barras: [{ nome: 'A', resto: 'B', valor: 4.7 }], nota: 'N', fontes: ['b'] }, grupos: [explicacao, explicacao] },
  fontes: [fonte('a'), fonte('b', 'secundaria')], ...muda,
});
const erros = (n: object) => esquemaNumeros.safeParse(n).error?.issues.map((i) => i.message).join(' ') ?? '';
it('exige fontes que existem, usadas, e uma primária em cada gráfico', () => {
  expect(erros(numeros())).toBe('');
  expect(erros(numeros({ fontes: [fonte('a')] }))).toContain('«b» não existe');
  expect(erros(numeros({ fontes: [fonte('a'), fonte('b'), fonte('c')] }))).toContain('«c» não é usada');
  expect(erros(numeros({ fontes: [fonte('a', 'secundaria'), fonte('b')] }))).toContain('precisa de uma fonte primária');
});
it('recusa séries com anos a menos e uma base fora dos dados', () => {
  expect(erros(numeros({ graficos: [{ ...grafico, series: [...grafico.series, { id: 't', nome: 'T', valores: [1, 2, 3, 4, 5, 6] }] }] }))).toContain('mesmo número de anos');
  expect(erros(numeros({ graficos: [{ ...grafico, base: 1999 }] }))).toContain('ano de base');
});
it('aceita dois grupos de duas séries, e uma série que acaba antes só com o ano indicado', () => {
  const serie = (id: string, muda: object = {}) => ({ id, nome: 'N', valores: [1, 2, 3, 4, 5, 6], ...muda });
  const curta = { valores: [1, 2, 3, 4, 5], ate: 2004 };
  const taxa = { nome: 'Taxa', valores: [1, 2, 3, 4, 5] };
  const par = { ...grafico, tipo: 'percentagem', base: undefined, grupos: [{ nome: 'A', taxa }, { nome: 'B', taxa }], series: [serie('a'), serie('b', curta), serie('c'), serie('d', curta)] };
  expect(erros(numeros({ graficos: [par] }))).toBe('');
  expect(erros(numeros({ graficos: [{ ...par, series: [...par.series.slice(0, 3), serie('d', { valores: curta.valores })] }] }))).toContain('mesmo número de anos');
  expect(erros(numeros({ graficos: [{ ...par, series: par.series.slice(0, 3) }] }))).toContain('quatro séries');
  expect(erros(numeros({ graficos: [{ ...par, grupos: [{ nome: 'A', taxa }, { nome: 'B', taxa: { ...taxa, valores: [1, 2, 3, 4, 5, 6] } }] }] }))).toContain('taxa de um grupo');
  expect(erros(numeros({ graficos: [{ ...par, series: [serie('a', { detalhe: { nome: 'mortes', valores: curta.valores } }), ...par.series.slice(1)] }] }))).toContain('detalhe');
});
