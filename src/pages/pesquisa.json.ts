import { todosMitos } from '../lib/mitos-site';
import { registoMito, registos } from '../lib/pesquisa';
import { todas } from '../lib/verificacoes';

// Só existe durante o build: astro.config.mjs cria o índice de pesquisa com estes dados e apaga o ficheiro.
export const GET = async () => Response.json([...(await todosMitos()).map(registoMito), ...(await todas()).flatMap(registos)]);
