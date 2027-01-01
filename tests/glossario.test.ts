import { expect, it } from 'vitest';
import { conferir, ligador, ondeAparece, type Termo } from '../src/lib/glossario';
import { temaValido } from '../src/lib/temas';

const t = (id: string, formas: string[], exceto: string[] = []) => ({ id, href: `/glossario/${id}/`, data: { termo: id, formas, exceto } }) as unknown as Termo;
const termos = [t('pib', ['PIB']), t('saldo', ['excedente', 'excedente orçamental'], ['agua']), t('ano-luz', ['anos-luz'])];
const ligados = (id: string, ...textos: string[]) => {
  const { cortar } = ligador(termos, id);
  return textos.map((s) => cortar(s).filter((p) => p.termo).map((p) => p.texto));
};

it('liga cada termo só na primeira vez que aparece na página', () => {
  expect(ligados('a', 'O PIB e o PIB.', 'O PIB a 570 anos-luz.')).toEqual([['PIB'], ['anos-luz']]);
});
it('prefere a forma mais longa e não muda o texto', () => {
  const s = 'Um excedente orçamental de 1% do PIB';
  const p = ligador(termos, 'a').cortar(s);
  expect(p.map((x) => x.texto).join('')).toBe(s);
  expect(p[1].texto).toBe('excedente orçamental');
});
it('não liga partes de palavras nem as exceções', () => {
  expect(ligados('a', 'PIBs, sub-PIB e PIB2')).toEqual([[]]);
  expect(ligados('agua', 'O excedente de água')).toEqual([[]]);
});
it('procura também nas afirmações', () => {
  const v = (id: string, texto: string) => ({ id, data: { titulo: '', resumo: '', limites: [], afirmacoes: [{ texto, explicacao: '' }] } }) as any;
  expect(ondeAparece(termos[1], [v('a', 'O excedente'), v('agua', 'O excedente'), v('b', 'Nada')]).map((x) => x.id)).toEqual(['a']);
});
it('recusa formas repetidas e exceções que não existem', () => {
  expect(() => conferir(termos, new Set(['agua']))).not.toThrow();
  expect(() => conferir(termos, new Set())).toThrow('«agua», que não existe');
  expect(() => conferir([...termos, t('b', ['PIB'])], new Set(['agua']))).toThrow('«PIB» está em');
});
it('reserva o endereço do glossário', () => expect(temaValido('Glossário')).toBe(false));
