interface Datado {
  id: string;
  data: { verificadoEm: Date; artigo: { publicadoEm: Date } };
}

/** Do artigo original mais recente para o mais antigo. Com a mesma data, primeiro a verificação mais recente. */
export const porArtigo = (a: Datado, b: Datado) =>
  +b.data.artigo.publicadoEm - +a.data.artigo.publicadoEm ||
  +b.data.verificadoEm - +a.data.verificadoEm ||
  a.id.localeCompare(b.id);

/** Verdadeiro a partir do dia seguinte àquele em que o artigo faz um ano (UTC). */
export const maisDeUmAno = (publicado: Date, agora = new Date()) =>
  +agora >= Date.UTC(publicado.getUTCFullYear() + 1, publicado.getUTCMonth(), publicado.getUTCDate() + 1);

/** Data curta, para linhas estreitas: «30 dez. 2026». */
export const dataCurta = (d: Date) =>
  `${d.getUTCDate()} ${d.toLocaleDateString('pt-PT', { month: 'short', timeZone: 'UTC' })} ${d.getUTCFullYear()}`;
