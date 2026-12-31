export interface Pessoa {
  nome: string;
  cargo?: string;
  /** Dia da declaração, se for conhecido. */
  data?: Date;
}

/** Quem disse a afirmação. Sem resultado, a frase é do texto do artigo. */
export const quemDisse = (v: { pessoas?: readonly Pessoa[] }, a: { autor?: string; citado?: string }) =>
  v.pessoas?.find((p) => p.nome === (a.autor ?? a.citado));
