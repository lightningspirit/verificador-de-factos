import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import satori from 'satori';
import sharp from 'sharp';
import { SITE } from '../config';
import { INDICE_MAXIMO, ROTULOS, itensContagem, numero, segmentos, type Classificacao, type Resultado } from './indice';

/** Imagem que as redes sociais e as aplicações de mensagens mostram com o link. Sempre em modo claro. */
export const LARGURA = 1200;
export const ALTURA = 630;

// Iguais às cores do modo claro em src/styles/site.css. Um teste compara-as.
export const CORES = {
  tinta: '#171717',
  suave: '#5a5a5a',
  acento: '#0b5a6b',
  confirmada: '#1d6b42',
  desatualizada: '#b85c00',
  enganadora: '#7d4420',
  incorreta: '#a3211f',
  'nao-verificavel': '#5a5a5a',
} as const;

// O satori só lê tipos de letra estáticos e converte o texto em formas: o resultado não depende das letras do servidor.
const require = createRequire(pathToFileURL(join(process.cwd(), 'package.json')));
const letra = async (familia: string, ficheiro: string, peso: 400 | 600 | 700) => ({
  name: familia,
  weight: peso,
  style: 'normal' as const,
  data: await readFile(require.resolve(`@fontsource/${ficheiro}/files/${ficheiro}-latin-${peso}-normal.woff`)),
});
const letras = Promise.all([letra('Serif', 'source-serif-4', 700), letra('Sans', 'libre-franklin', 400), letra('Sans', 'libre-franklin', 600)]);

type Filho = No | string | false | null;
interface No { type: string; props: Record<string, unknown> }
const no = (style: Record<string, unknown>, ...children: Filho[]): No => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

const marca = {
  type: 'svg',
  props: {
    viewBox: '2 2 28 28', width: 30, height: 30,
    children: [
      { type: 'path', props: { fill: CORES.tinta, d: 'M2 20h8v10H2zM12 12h8v18h-8z' } },
      { type: 'path', props: { fill: CORES.acento, fillRule: 'evenodd', d: 'M22 2h8v28h-8zM24 4v24h4V4z' } },
    ],
  },
};

const etiqueta = (c: Classificacao, tamanho: number) =>
  no(
    { border: `2px solid ${CORES[c]}`, padding: `${tamanho / 4}px ${tamanho / 2}px`, fontSize: tamanho, fontWeight: 600, ...(c === 'incorreta' ? { background: CORES[c], color: '#fff' } : { color: CORES[c] }) },
    ROTULOS[c][0],
  );

const indice = (valor: number) =>
  no(
    { flexDirection: 'column', gap: 14, width: 430 },
    no({ alignItems: 'baseline', fontSize: 28 }, no({ fontFamily: 'Serif', fontSize: 64, lineHeight: 1, marginRight: 14 }, numero(valor)), `de ${INDICE_MAXIMO} · índice de rigor`),
    no(
      { gap: 5 },
      ...segmentos(valor).map((s) =>
        no({ flexGrow: 1, height: 18, border: `2px solid ${CORES.tinta}` }, s !== 'vazio' && no({ width: s === 'cheio' ? '100%' : '50%', height: '100%', background: CORES.tinta })),
      ),
    ),
  );

interface Conteudo {
  seccao: string;
  titulo: string;
  /** O que aparece em baixo: o índice e a contagem, a classificação ou uma frase. */
  resultado?: Pick<Resultado, 'indice' | 'contagem'>;
  classificacao?: Classificacao;
  /** Num mito, é a ideia a que a classificação se refere: o título é uma pergunta. */
  nota?: string;
}

/** O título encolhe com o comprimento, para caber sempre em quatro linhas. */
export const tamanhoTitulo = (titulo: string) => (titulo.length > 95 ? 54 : titulo.length > 60 ? 62 : 74);

export async function imagem({ seccao, titulo, resultado, classificacao, nota }: Conteudo) {
  const svg = await satori(
    no(
      { boxSizing: 'border-box', width: LARGURA, height: ALTURA, flexDirection: 'column', background: '#fff', color: CORES.tinta, fontFamily: 'Sans', padding: '44px 64px 48px' },
      no(
        { justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${CORES.tinta}`, paddingBottom: 24 },
        no({ alignItems: 'center', gap: 14, fontFamily: 'Serif', fontSize: 34 }, marca, SITE.nome),
        no({ fontSize: 26, fontWeight: 600, color: CORES.acento }, seccao),
      ),
      no({ flexGrow: 1, alignItems: 'center' }, no({ fontFamily: 'Serif', fontSize: tamanhoTitulo(titulo), lineHeight: 1.14, letterSpacing: '-0.015em' }, titulo)),
      no(
        { justifyContent: 'space-between', alignItems: 'flex-end', minHeight: 60 },
        resultado && resultado.indice !== null ? indice(resultado.indice) : null,
        classificacao ? etiqueta(classificacao, 32) : null,
        resultado ? no({ fontSize: 24, color: CORES.suave, flexWrap: 'wrap', maxWidth: resultado.indice === null ? 1072 : 580, lineHeight: 1.4 }, itensContagem(resultado.contagem).map((i) => i.texto).join(' · ')) : null,
        nota ? no({ fontSize: 28, color: CORES.suave, lineHeight: 1.4, maxWidth: classificacao ? 740 : 1072 }, nota) : null,
      ),
    ) as never,
    { width: LARGURA, height: ALTURA, fonts: await letras },
  );
  // Com preto, branco, cinzentos e uma cor, uma paleta pequena chega e o ficheiro fica leve.
  return sharp(Buffer.from(svg)).png({ palette: true, colours: 32 }).toBuffer();
}

export const png = (dados: Uint8Array) => new Response(new Uint8Array(dados), { headers: { 'Content-Type': 'image/png' } });
