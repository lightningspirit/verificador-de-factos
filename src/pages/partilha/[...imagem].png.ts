import type { APIContext } from 'astro';
import { SITE } from '../../config';
import { IMAGEM_SITE, imagemDe } from '../../lib/dados';
import { todosMitos } from '../../lib/mitos-site';
import { imagem, png } from '../../lib/partilha';
import { todasTematicas } from '../../lib/tematicas-site';
import { todas } from '../../lib/verificacoes';

type Conteudo = Parameters<typeof imagem>[0];
const rota = (ficheiro: string, props: Conteudo) => ({ params: { imagem: ficheiro.slice('/partilha/'.length, -'.png'.length) }, props });

export async function getStaticPaths() {
  return [
    rota(IMAGEM_SITE, { seccao: '', titulo: SITE.lema }),
    ...(await todas()).map((v) => rota(imagemDe(v.href), { seccao: v.data.tema, titulo: v.data.titulo, resultado: v.resultado })),
    ...(await todosMitos()).map((m) => rota(imagemDe(m.href), { seccao: 'Mitos', titulo: m.data.pergunta, classificacao: m.data.classificacao, nota: `«${m.data.ideia}»` })),
    ...(await todasTematicas()).map((t) => rota(imagemDe(t.href), { seccao: 'Temáticas', titulo: t.data.titulo, nota: `${t.total} afirmações de ${t.verificacoes.length} artigos verificados` })),
  ];
}
export const GET = async ({ props }: APIContext<Conteudo>) => png(await imagem(props));
