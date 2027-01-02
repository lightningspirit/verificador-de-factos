export interface VersaoMetodo {
  versao: string;
  /** Dia em que a versão foi publicada. */
  data: string;
  mudancas: string[];
}

/**
 * Registo público das alterações ao método, da versão mais recente para a mais antiga.
 * A primeira é a versão em vigor. Diz o que mudou para o leitor, e não o que mudou no código.
 */
export const VERSOES_METODO: readonly VersaoMetodo[] = [
  {
    versao: '1.4',
    data: '2027-01-01',
    mudancas: [
      'Dados revistos: se o valor novo muda até 10% e a conclusão é a mesma, a afirmação fica confirmada. Nos outros casos, é desatualizada.',
      'Valores fixados por lei têm de estar exatos. A margem de 10% não se aplica.',
      'Um valor certo com a data errada é enganador, exceto se o desvio for até 10% e a conclusão a mesma.',
      'As contas sobre uma previsão passam para os limites da página. Se o artigo cita uma previsão publicada, verificamos se está bem citada.',
      'Contexto em falta: se a escolha entre confirmada e enganadora não é evidente, a explicação diz porquê.',
      'Revimos as páginas publicadas com estas regras e corrigimos 19.',
    ],
  },
  {
    versao: '1.3',
    data: '2026-12-31',
    mudancas: [
      'Contexto em falta: a afirmação é enganadora se o contexto inverte ou reduz muito a conclusão.',
      'Números: até 10% de desvio é confirmada, acima de 20% é incorreta e entre os dois é enganadora. Uma troca de algarismos segue a mesma regra.',
      'Afirmação central: é o título do jornal nas notícias e a frase do nosso título nas páginas sobre declarações.',
      'Opiniões e previsões deixam de ser classificadas.',
      'Nas páginas sobre declarações, cada afirmação indica quem a fez.',
      'A página não mostra índice com menos de cinco afirmações verificáveis, ou se as afirmações não são todas da mesma pessoa. Por isso, 36 das 94 páginas publicadas ficaram sem índice.',
    ],
  },
  {
    versao: '1.2',
    data: '2026-12-31',
    mudancas: ['O índice passa a ser arredondado ao meio ponto mais próximo, e não à unidade. Cinco páginas mudaram de índice.'],
  },
  {
    versao: '1.1',
    data: '2026-12-30',
    mudancas: ['Se o título ou uma afirmação central for enganador, o índice não passa de 6.'],
  },
  {
    versao: '1.0',
    data: '2026-12-30',
    mudancas: ['Primeira versão: cinco classificações, índice de 0 a 9 e máximo de 4 se o título ou uma afirmação central estiver incorreto.'],
  },
];
