import { quemDisse, type Pessoa } from './autoria.ts';
import { ROTULOS, numero, type Classificacao } from './indice.ts';

/** Um resultado possível: a verificação inteira ou uma das suas afirmações. */
export interface Registo {
  url: string;
  conteudo: string;
  titulo: string;
  /** Tudo aqui serve para filtrar ou para mostrar. O texto pesquisado é só o conteúdo e o título. */
  filtros: Record<string, string>;
}

interface Verificacao {
  href: string;
  resultado: { indice: number | null };
  data: {
    titulo: string;
    resumo: string;
    tema: string;
    artigo: { titulo: string; orgao: string; publicadoEm: Date };
    pessoas?: readonly Pessoa[];
    afirmacoes: readonly { autor?: string; citado?: string; texto: string; explicacao: string; classificacao: Classificacao }[];
  };
}

const semPonto = (s: string) => s.trim().replace(/\.$/, '');

export function registos({ href, resultado, data: d }: Verificacao): Registo[] {
  const comum = { tema: d.tema, orgao: d.artigo.orgao, data: d.artigo.publicadoEm.toISOString().slice(0, 10) };
  return [
    {
      url: href,
      titulo: d.titulo,
      conteudo: [d.titulo, d.resumo, d.artigo.titulo, d.artigo.orgao, d.tema].map(semPonto).join('. '),
      filtros: { ...comum, tipo: 'verificacao', indice: resultado.indice === null ? '' : numero(resultado.indice) },
    },
    ...d.afirmacoes.map((a, i) => ({
      url: `${href}#afirmacao-${i + 1}`,
      titulo: a.texto,
      conteudo: [semPonto(a.texto), quemDisse(d, a)?.nome, a.explicacao].filter(Boolean).join('. '),
      filtros: { ...comum, tipo: 'afirmacao', artigo: d.titulo, classificacao: ROTULOS[a.classificacao][0] },
    })),
  ];
}

interface Mito {
  href: string;
  data: { pergunta: string; ideia: string; resposta: string; tema: string; verificadoEm: Date; classificacao: Classificacao };
}

/** Um mito é um só resultado, com a sua classificação. Não tem jornal nem índice. */
export const registoMito = ({ href, data: m }: Mito): Registo => ({
  url: href,
  titulo: m.pergunta,
  conteudo: `${m.pergunta} ${[m.ideia, m.resposta, m.tema].map(semPonto).join('. ')}`,
  filtros: { tipo: 'mito', tema: m.tema, data: m.verificadoEm.toISOString().slice(0, 10), classificacao: ROTULOS[m.classificacao][0] },
});

const simples = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * O Pagefind encurta uma palavra desconhecida até encontrar algo: «xyzabc» daria os textos com «X».
 * Um texto só corresponde se tiver o início de cada palavra pesquisada.
 */
export function corresponde(pesquisa: string, texto: string) {
  const alvo = simples(texto);
  return (simples(pesquisa).match(/[\p{L}\p{N}]+/gu) ?? []).every((p) => alvo.includes(p.slice(0, 4)));
}
