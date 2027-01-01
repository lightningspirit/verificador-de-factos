import { expect, it } from 'vitest';
import { dataCurta, maisDeUmAno, porArtigo } from '../src/lib/datas';

const v = (id: string, publicadoEm: string, verificadoEm: string) => ({
  id,
  data: { verificadoEm: new Date(verificadoEm), artigo: { publicadoEm: new Date(publicadoEm) } },
});
const ordem = (...lista: ReturnType<typeof v>[]) => lista.sort(porArtigo).map((x) => x.id);

it('ordena pela data do artigo, mesmo que a verificação do mais antigo seja mais recente', () => {
  expect(ordem(v('antigo', '2026-10-23', '2026-12-31'), v('recente', '2026-12-29', '2026-12-30'))).toEqual(['recente', 'antigo']);
});
it('com a mesma data do artigo, mostra primeiro a verificação mais recente e depois usa o id', () => {
  expect(
    ordem(v('b', '2026-12-30', '2026-12-30'), v('a', '2026-12-30', '2026-12-30'), v('c', '2026-12-30', '2026-12-31')),
  ).toEqual(['c', 'a', 'b']);
});
it('só considera antigo o artigo depois do dia em que faz um ano', () => {
  const publicado = new Date('2025-12-31');
  expect(maisDeUmAno(publicado, new Date('2026-12-31T23:59:59Z'))).toBe(false);
  expect(maisDeUmAno(publicado, new Date('2027-01-01T00:00:00Z'))).toBe(true);
});
it('escreve a data curta com o mês abreviado', () => {
  expect(dataCurta(new Date('2026-12-30'))).toBe('30 dez. 2026');
  expect(dataCurta(new Date('2026-05-01'))).toBe('1 mai. 2026');
});
