import { VERSOES_METODO } from './lib/versoes-metodo';

// O nome é provisório. Para o mudar, altere só este ficheiro (e o "name" em wrangler.jsonc).
export const SITE = {
  nome: 'Verificador de Factos',
  lema: 'Artigos de imprensa e afirmações públicas comparados com as fontes',
  // Endereço usado no RSS e nos links canónicos. Mude-o quando o domínio próprio estiver ligado.
  url: 'https://verificador-de-factos.lightningspirit.workers.dev',
  // false: pede aos motores de busca que não indexem o site. No lançamento, mude para true.
  indexar: false,
  // Link para comunicar erros, na página Método. Se ficar vazio, a página mostra que o contacto ainda não existe.
  contacto: 'https://github.com/lightningspirit/verificador-de-factos/issues/new?template=erro.yml',
};
/** A versão em vigor é a primeira do registo. */
export const VERSAO_METODO = VERSOES_METODO[0].versao;
