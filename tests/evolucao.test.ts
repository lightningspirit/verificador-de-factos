import { expect, it } from 'vitest';
import { esquemaNumeros } from '../src/lib/esquema-numeros';
import { anosDoEixo, desenhar, escrever, lerAno, marcas, variacao } from '../src/lib/evolucao';

it('escreve as variações e os valores como no texto', () => {
  expect([variacao(263.85, 100), variacao(50, 100), variacao(100, 100)]).toEqual(['+164%', '−50%', '0%']);
  expect(escrever('indice', 213.83, 121.74)).toBe('+76%');
  expect(escrever('percentagem', 54.4, 1)).toBe('54,4%');
  expect(escrever('numero', 125708, 1)).toBe('125.708');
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
  expect(d.pontos[0][1]!.y).toBeLessThan(d.pontos[1][1]!.y);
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

const longo = (muda: object = {}, serie: object = {}) => numeros({
  graficos: [{ ...grafico, tipo: 'decimal', base: undefined, inicio: 1900, vistas: [1950], marcos: [{ ano: 1918, nome: 'M' }],
    series: [{ id: 's', nome: 'S', inicio: 1950, antes: [[1900, 30], [1920, 40]], valores: [50, 51, 52, 53, 54], ...serie }, { id: 't', nome: 'T', inicio: 1952, valores: [1, 2, 3, 4, 5] }], ...muda }],
});
it('dá uma casa a cada ano, sem inventar os que faltam', () => {
  const [s, t] = esquemaNumeros.parse(longo()).graficos[0].series.map((x) => x.valores);
  expect([s.length, t.length]).toEqual([57, 57]);
  expect([s[0], s[1], s[20], s[50], s[56], t[51], t[56]]).toEqual([30, null, 40, 50, null, null, 5]);
  const d = desenhar('decimal', [s, t], 1900, 1900);
  expect(d.linhas[0].split('L')).toHaveLength(7);
  expect(d.soltos.map((l) => l.length)).toEqual([2, 0]);
  expect([1899, 1900, 1919, 1950, 1956].map((a) => lerAno('decimal', s, a, 1900, 1900))).toEqual(['Sem dados', '30,0', '30,0 (1900)', '50,0', '54,0 (1954)']);
  expect(lerAno('decimal', s, 1949, 1900, 1940)).toBe('Sem dados');
});
it('recusa anos soltos, vistas e marcos fora dos dados', () => {
  expect(erros(longo())).toBe('');
  expect(erros(longo({}, { antes: [[1920, 40], [1900, 30]] }))).not.toBe('');
  expect(erros(longo({}, { antes: [[1900, 30], [1950, 40]] }))).toContain('não estão por ordem');
  expect(erros(longo({ inicio: 1890 }))).toContain('primeiro ano do gráfico');
  expect(erros(longo({ vistas: [1955] }))).toContain('vista');
  expect(erros(longo({ marcos: [{ ano: 1990, nome: 'M' }] }))).toContain('marcos');
});

it('aceita dois grupos de duas séries, com rótulo, detalhe e taxa nos anos comuns', () => {
  const serie = (id: string, muda: object = {}) => ({ id, nome: 'N', rotulo: 'R', valores: [1, 2, 3, 4, 5, 6], ...muda });
  const curta = { inicio: 2000, valores: [1, 2, 3, 4, 5] };
  const taxa = { nome: 'Taxa', valores: [1, 2, 3, 4, 5] };
  const detalhe = { nome: 'mortes', valores: [10, 20, 30, 40, 50, 60] };
  const par = { ...grafico, tipo: 'percentagem', base: undefined, grupos: [{ nome: 'A', taxa }, { nome: 'B', taxa }], series: [serie('a', { detalhe }), serie('b', curta), serie('c'), serie('d', curta)] };
  const g = esquemaNumeros.parse(numeros({ graficos: [par] })).graficos[0];
  expect(g.grupos![0].taxa.valores).toEqual([1, 2, 3, 4, 5, null]);
  expect(g.series[0].detalhe!.valores.at(-1)).toBe(60);
  expect(lerAno('numero', g.series[1].valores, 2005, 2000, 2000, 'veículos')).toBe('5 veículos (2004)');
  const com = (muda: object) => erros(numeros({ graficos: [{ ...par, ...muda }] }));
  expect(com({ series: par.series.slice(0, 3) })).toContain('quatro séries');
  expect(com({ series: [serie('a', { rotulo: undefined }), ...par.series.slice(1)] })).toContain('rótulo');
  expect(com({ grupos: [{ nome: 'A', taxa }, { nome: 'B', taxa: { ...taxa, valores: [1, 2, 3, 4, 5, 6] } }] })).toContain('taxa');
  expect(com({ series: [serie('a', { detalhe: { ...detalhe, valores: [1, 2, 3, 4, 5] } }), ...par.series.slice(1)] })).toContain('detalhe');
  expect(com({ grupos: undefined, comparar: 'b' })).toContain('só um gráfico com grupos');
});
