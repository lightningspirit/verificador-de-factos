// Mostra ao revisor só o que ele precisa para classificar: artigo, afirmações e fontes.
// Uso: git show origin/<ramo>:src/content/verificacoes/<id>.yaml | node scripts/revisao-cega.mjs
import { text } from 'node:stream/consumers';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';

// Lista do que se mostra, e não do que se esconde: um campo novo fica escondido até alguém o juntar aqui.
export function vistaCega(yaml) {
  const v = parse(yaml);
  return {
    artigo: v.artigo,
    acesso: v.acesso?.tipo,
    afirmacoes: v.afirmacoes.map(({ texto, autor, citado }, i) => ({ n: i + 1, texto, autor, citado })),
    fontes: v.fontes.map(({ titulo, entidade, data, url }) => ({ titulo, entidade, data, url })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(vistaCega(await text(process.stdin)), null, 2));
}
