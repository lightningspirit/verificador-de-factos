import { SITE } from '../config';
import { ROTULOS, type Classificacao } from './indice';

/** Dados estruturados (schema.org, em JSON-LD): dizem aos motores de busca o que é cada página. */
type No = Record<string, unknown>;

export const absoluto = (caminho: string) => new URL(caminho, SITE.url).href;
/** Imagem de partilha de uma página: `/habitacao/x/` tem `/partilha/habitacao/x.png`. */
export const imagemDe = (href: string) => `/partilha${href.replace(/\/$/, '')}.png`;
export const IMAGEM_SITE = '/partilha/site.png';
export const LICENCA = 'https://creativecommons.org/licenses/by/4.0/deed.pt';

const dia = (d: Date) => d.toISOString().slice(0, 10);

/** Dia da última mudança que a página declara: a verificação ou a correção mais recente. */
export const alteradoEm = (d: { verificadoEm: Date; correcoes: readonly { data: Date }[] }) =>
  new Date(Math.max(+d.verificadoEm, ...d.correcoes.map((c) => +c.data)));

const ID_SITE = absoluto('/#site');
const ID_ORGANIZACAO = absoluto('/#organizacao');
const organizacao = {
  '@type': 'Organization',
  '@id': ID_ORGANIZACAO,
  name: SITE.nome,
  url: absoluto('/'),
  logo: absoluto('/logo.png'),
  publishingPrinciples: absoluto('/metodo/'),
  correctionsPolicy: absoluto('/metodo/#correcoes'),
};

export const dadosSite = (): No[] => [
  { '@type': 'WebSite', '@id': ID_SITE, name: SITE.nome, description: SITE.lema, url: absoluto('/'), inLanguage: 'pt-PT', publisher: { '@id': ID_ORGANIZACAO } },
  organizacao,
];

/** O caminho até à página. O último passo é a própria página. */
export const caminho = (...passos: [nome: string, href: string][]): No => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Início', '/'], ...passos].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluto(href) })),
});

const pagina = (href: string) => ({
  url: absoluto(href),
  mainEntityOfPage: absoluto(href),
  image: absoluto(imagemDe(href)),
  inLanguage: 'pt-PT',
  isPartOf: { '@id': ID_SITE },
  // O autor é o site: o modelo de IA está escrito em cada página, e não é uma pessoa.
  author: organizacao,
  publisher: { '@id': ID_ORGANIZACAO },
  license: LICENCA,
});

interface Verificacao {
  href: string;
  hrefTema: string;
  data: {
    titulo: string;
    resumo: string;
    tema: string;
    verificadoEm: Date;
    correcoes: readonly { data: Date }[];
    artigo: { titulo: string; orgao: string; publicadoEm: Date; url: string };
    fontes: readonly { url: string }[];
  };
}

/**
 * Não usa ClaimReview: uma verificação tem várias afirmações, e a classificação de uma só não é a do artigo.
 * Um título pode estar confirmado por citar bem uma frase errada.
 */
export const dadosVerificacao = ({ href, hrefTema, data: d }: Verificacao): No[] => [
  {
    '@type': 'Article',
    headline: d.titulo,
    description: d.resumo,
    datePublished: dia(d.verificadoEm),
    dateModified: dia(alteradoEm(d)),
    articleSection: d.tema,
    ...pagina(href),
    about: {
      '@type': 'Article',
      headline: d.artigo.titulo,
      url: d.artigo.url,
      datePublished: dia(d.artigo.publicadoEm),
      publisher: { '@type': 'Organization', name: d.artigo.orgao },
    },
    citation: d.fontes.map((f) => f.url),
  },
  caminho([d.tema, hrefTema], [d.titulo, href]),
];

interface Mito {
  href: string;
  data: {
    pergunta: string;
    ideia: string;
    resposta: string;
    tema: string;
    verificadoEm: Date;
    classificacao: Classificacao;
    correcoes: readonly { data: Date }[];
    fontes: readonly { url: string }[];
  };
}

/** Um mito tem uma só ideia e uma só classificação: é o caso para que o ClaimReview foi feito. */
export const dadosMito = ({ href, data: d }: Mito): No[] => [
  {
    '@type': 'Article',
    headline: d.pergunta,
    description: d.resposta,
    // `verificadoEm` avança quando um mito é revisto: com correções, a primeira data pode já não estar no ficheiro.
    ...(d.correcoes.length === 0 && { datePublished: dia(d.verificadoEm) }),
    dateModified: dia(alteradoEm(d)),
    articleSection: d.tema,
    ...pagina(href),
    citation: d.fontes.map((f) => f.url),
  },
  {
    '@type': 'ClaimReview',
    url: absoluto(href),
    claimReviewed: d.ideia,
    author: { '@id': ID_ORGANIZACAO, '@type': 'Organization', name: SITE.nome, url: absoluto('/') },
    // Só o nome: as classificações não são uma escala de números.
    reviewRating: { '@type': 'Rating', alternateName: ROTULOS[d.classificacao][0] },
  },
  caminho(['Mitos', '/mitos/'], [d.pergunta, href]),
];

export const dadosTematica = (t: { href: string; atualizada: Date; data: { titulo: string; apresentacao: string }; verificacoes: readonly { href: string }[] }): No[] => [
  {
    '@type': 'CollectionPage',
    name: t.data.titulo,
    description: t.data.apresentacao,
    dateModified: dia(t.atualizada),
    ...pagina(t.href),
    hasPart: t.verificacoes.map((v) => ({ '@type': 'Article', url: absoluto(v.href) })),
  },
  caminho(['Temáticas', '/tematicas/'], [t.data.titulo, t.href]),
];

export const dadosTermo = (t: { href: string; data: { termo: string; nome?: string; curta: string } }): No[] => [
  {
    '@type': 'DefinedTerm',
    name: t.data.termo,
    ...(t.data.nome && { alternateName: t.data.nome }),
    description: t.data.curta,
    url: absoluto(t.href),
    inLanguage: 'pt-PT',
    inDefinedTermSet: { '@type': 'DefinedTermSet', name: `Glossário do ${SITE.nome}`, url: absoluto('/glossario/') },
  },
  caminho(['Glossário', '/glossario/'], [t.data.termo, t.href]),
];

/** JSON para dentro de <script>: sem «<», um texto não consegue fechar a etiqueta. */
export const jsonLd = (nos: readonly No[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nos }).replace(/</g, '\\u003c');
