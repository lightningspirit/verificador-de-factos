export interface Guardado {
  id: string;
  titulo: string;
  indice: number | null;
  data: string;
}

export const CHAVE = 'guardados';
type Armazem = Pick<Storage, 'getItem' | 'setItem'>;

const valido = (x: any): x is Guardado =>
  !!x &&
  typeof x.id === 'string' &&
  /^[a-z0-9][a-z0-9-]*$/.test(x.id) &&
  typeof x.titulo === 'string' &&
  typeof x.data === 'string' &&
  (x.indice === null || (Number.isInteger(x.indice * 2) && x.indice >= 0 && x.indice <= 9));

/** Lê a lista. Dados corrompidos ou acesso bloqueado dão uma lista vazia. */
export function ler(armazem: Armazem): Guardado[] {
  try {
    const dados = JSON.parse(armazem.getItem(CHAVE) ?? '[]');
    return Array.isArray(dados) ? dados.filter(valido) : [];
  } catch {
    return [];
  }
}

/** Devolve false se o browser recusar a escrita (modo privado, sem espaço). */
export function escrever(armazem: Armazem, lista: Guardado[]): boolean {
  try {
    armazem.setItem(CHAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

export const contem = (lista: Guardado[], id: string) => lista.some((g) => g.id === id);

export const alternar = (lista: Guardado[], item: Guardado) =>
  contem(lista, item.id) ? lista.filter((g) => g.id !== item.id) : [item, ...lista];
