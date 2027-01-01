import { describe, expect, it } from 'vitest';
import { afirmacaoInicial, calcularIndice, fracao, itensContagem, linhasCalculo, numero, pontosDe, segmentos, type Classificacao } from '../src/lib/indice';

const lista = (o: Partial<Record<Classificacao, number>>) =>
  Object.entries(o).flatMap(([classificacao, n]) => Array.from({ length: n! }, () => ({ classificacao: classificacao as Classificacao })));

describe('calcularIndice', () => {
  it('segue o exemplo do plano: 11,67 em 17 dá 6,2 e fica em 6', () => {
    const r = calcularIndice(lista({ confirmada: 10, desatualizada: 1, enganadora: 3, incorreta: 3, 'nao-verificavel': 2 }));
    expect(r.pontos).toBeCloseTo(11.667, 3);
    expect(r).toMatchObject({ indice: 6, verificaveis: 17, total: 19, limitado: false });
  });
  it('dá os extremos 0 e 9', () => {
    expect(calcularIndice(lista({ confirmada: 5 })).indice).toBe(9);
    expect(calcularIndice(lista({ incorreta: 5 })).indice).toBe(0);
  });
  it('arredonda ao meio ponto mais próximo', () => {
    expect(calcularIndice(lista({ confirmada: 3, incorreta: 3 })).indice).toBe(4.5); // 4,5
    expect(calcularIndice(lista({ confirmada: 8, enganadora: 1 })).indice).toBe(8.5); // 8,33
    expect(calcularIndice(lista({ confirmada: 6, incorreta: 1 })).indice).toBe(7.5); // 7,71
  });
  it('arredonda para cima quando fica a meio de dois valores', () => {
    expect(calcularIndice(lista({ confirmada: 6, incorreta: 2 })).indice).toBe(7); // 6,75
    expect(calcularIndice(lista({ confirmada: 2, incorreta: 6 })).indice).toBe(2.5); // 2,25
  });
  it('não dá índice abaixo de metade, mas dá com exatamente metade', () => {
    expect(calcularIndice(lista({ confirmada: 5, 'nao-verificavel': 6 }))).toMatchObject({ indice: null, semIndice: 'metade' });
    expect(calcularIndice(lista({ confirmada: 5, 'nao-verificavel': 5 }))).toMatchObject({ indice: 9, semIndice: null });
    expect(calcularIndice([]).indice).toBeNull();
  });
  it('não dá índice com menos de cinco afirmações verificáveis', () => {
    expect(calcularIndice(lista({ confirmada: 4, 'nao-verificavel': 1 }))).toMatchObject({ indice: null, semIndice: 'poucas', verificaveis: 4 });
    expect(calcularIndice(lista({ confirmada: 4, incorreta: 1 })).indice).toBe(7);
  });
  it('não dá índice quando as afirmações são de mais de uma pessoa', () => {
    const de = (autor?: string) => ({ classificacao: 'confirmada' as const, autor });
    expect(calcularIndice([de('A'), de('A'), de('A'), de('A'), de('B')])).toMatchObject({ indice: null, semIndice: 'autores' });
    expect(calcularIndice([de('A'), de('A'), de('A'), de('A'), de()])).toMatchObject({ indice: null, semIndice: 'autores' });
    expect(calcularIndice(Array.from({ length: 5 }, () => de('A'))).indice).toBe(9);
    expect(calcularIndice(Array.from({ length: 5 }, () => de())).indice).toBe(9);
  });
  it('limita a 4 quando uma afirmação central está incorreta', () => {
    const r = calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'incorreta', central: true }]);
    expect(r).toMatchObject({ indice: 4, limitado: true });
    expect(calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }]).limitado).toBe(true);
  });
  it('limita a 6 quando uma afirmação central é enganadora, sem subir índices mais baixos', () => {
    const r = calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }]);
    expect(r).toMatchObject({ indice: 6, limitado: true, limite: { classificacao: 'enganadora', maximo: 6 } });
    expect(calcularIndice([...lista({ incorreta: 9 }), { classificacao: 'enganadora', central: true }])).toMatchObject({ indice: 0.5, limitado: false });
    const ambas = calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }, { classificacao: 'incorreta', central: true }]);
    expect(ambas.indice).toBe(4);
  });
});

it('descreve a contagem no singular e no plural', () => {
  expect(itensContagem(calcularIndice(lista({ confirmada: 2, incorreta: 1, 'nao-verificavel': 2 })).contagem)).toEqual([
    { classificacao: 'confirmada', texto: '2 confirmadas' },
    { classificacao: 'incorreta', texto: '1 incorreta' },
    { classificacao: 'nao-verificavel', texto: '2 não verificáveis' },
  ]);
});

it('desenha um segmento por ponto, com metade para o meio ponto', () => {
  expect(segmentos(7.5)).toEqual([...Array(7).fill('cheio'), 'meio', 'vazio']);
  expect(segmentos(8.5).at(-1)).toBe('meio');
  expect(segmentos(6)).toEqual([...Array(6).fill('cheio'), ...Array(3).fill('vazio')]);
  expect(segmentos(0)).toEqual(Array(9).fill('vazio'));
});
it('escreve o meio ponto com vírgula e o inteiro sem casas decimais', () => {
  expect(numero(8.5)).toBe('8,5');
  expect(numero(8)).toBe('8');
});

it('escreve os pontos em terços, sem arredondar', () => {
  expect([0, 1 / 3, 2 / 3, 4, 17 / 3].map(fracao)).toEqual(['0', '1/3', '2/3', '4', '5 + 2/3']);
});
it('mostra as parcelas do cálculo, que somam os pontos do índice', () => {
  const afirmacoes = lista({ enganadora: 2, confirmada: 1, 'nao-verificavel': 1, incorreta: 1 });
  const linhas = linhasCalculo(afirmacoes);
  expect(linhas.map((l) => [l.classificacao, l.numeros])).toEqual([
    ['confirmada', [3]], ['enganadora', [1, 2]], ['incorreta', [5]], ['nao-verificavel', [4]],
  ]);
  expect(linhas.at(-1)!.parcela).toBeNull();
  expect(linhas.reduce((t, l) => t + (l.parcela?.pontos ?? 0), 0)).toBeCloseTo(calcularIndice(afirmacoes).pontos);
});
it('guarda o valor arredondado antes do limite', () => {
  expect(calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }])).toMatchObject({ arredondado: 8.5, indice: 6 });
});

describe('pontosDe', () => {
  it('soma o mesmo que calcularIndice', () => {
    const l = lista({ confirmada: 11, desatualizada: 1, enganadora: 2, incorreta: 2, 'nao-verificavel': 3 });
    const soma = l.reduce((n, a) => n + pontosDe(a.classificacao), 0);
    expect(soma).toBeCloseTo(calcularIndice(l).pontos, 9);
    expect(fracao(soma)).toBe('12 + 1/3');
  });
});

describe('afirmação aberta no diagrama do método', () => {
  const lista = (...c: Classificacao[]) => c.map((classificacao) => ({ classificacao }));
  it('abre o erro mais grave', () => {
    expect(afirmacaoInicial(lista('confirmada', 'enganadora', 'incorreta', 'incorreta'))).toBe(2);
  });
  // Em janeiro de 2027, o artigo de exemplo deixou de ter incorretas e a página do método ficou sem interatividade.
  it('sem incorretas, passa à classificação seguinte', () => {
    expect(afirmacaoInicial(lista('nao-verificavel', 'confirmada', 'enganadora'))).toBe(2);
    expect(afirmacaoInicial(lista('nao-verificavel', 'confirmada'))).toBe(1);
    expect(afirmacaoInicial(lista('nao-verificavel'))).toBe(0);
  });
});
