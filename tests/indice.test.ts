import { describe, expect, it } from 'vitest';
import { calcularIndice, itensContagem, type Classificacao } from '../src/lib/indice';

const lista = (o: Partial<Record<Classificacao, number>>) =>
  Object.entries(o).flatMap(([classificacao, n]) => Array.from({ length: n! }, () => ({ classificacao: classificacao as Classificacao })));

describe('calcularIndice', () => {
  it('segue o exemplo do plano: 11,67 em 17 dá 6', () => {
    const r = calcularIndice(lista({ confirmada: 10, desatualizada: 1, enganadora: 3, incorreta: 3, 'nao-verificavel': 2 }));
    expect(r.pontos).toBeCloseTo(11.667, 3);
    expect(r).toMatchObject({ indice: 6, verificaveis: 17, total: 19, limitado: false });
  });
  it('dá os extremos 0 e 9', () => {
    expect(calcularIndice(lista({ confirmada: 3 })).indice).toBe(9);
    expect(calcularIndice(lista({ incorreta: 3 })).indice).toBe(0);
  });
  it('arredonda meio ponto para cima', () => {
    expect(calcularIndice(lista({ confirmada: 1, incorreta: 1 })).indice).toBe(5);
  });
  it('não dá índice abaixo de metade, mas dá com exatamente metade', () => {
    expect(calcularIndice(lista({ confirmada: 1, 'nao-verificavel': 2 })).indice).toBeNull();
    expect(calcularIndice(lista({ confirmada: 1, 'nao-verificavel': 1 })).indice).toBe(9);
    expect(calcularIndice([]).indice).toBeNull();
  });
  it('limita a 4 quando uma afirmação central está incorreta', () => {
    const r = calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'incorreta', central: true }]);
    expect(r).toMatchObject({ indice: 4, limitado: true });
    expect(calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }]).limitado).toBe(true);
  });
  it('limita a 6 quando uma afirmação central é enganadora, sem subir índices mais baixos', () => {
    const r = calcularIndice([...lista({ confirmada: 9 }), { classificacao: 'enganadora', central: true }]);
    expect(r).toMatchObject({ indice: 6, limitado: true, limite: { classificacao: 'enganadora', maximo: 6 } });
    expect(calcularIndice([...lista({ incorreta: 9 }), { classificacao: 'enganadora', central: true }])).toMatchObject({ indice: 0, limitado: false });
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
