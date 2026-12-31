import { CLASSIFICACOES, INDICE_MAXIMO, calcularIndice, numero, segmentos, type Classificacao } from '../lib/indice';
import { TERCOS_POR_CLASSE, fracao } from '../lib/metodo';

// Percurso: escolher uma afirmação no diagrama
const percurso = document.querySelector<HTMLElement>('[data-percurso]');
if (percurso) {
  const quadrados = [...percurso.querySelectorAll<HTMLAnchorElement>('[data-afirmacao]')];
  const total = quadrados.length;
  let atual = Number(percurso.querySelector<HTMLElement>('[data-afirmacao].ativa')!.dataset.afirmacao);
  const escolher = (n: number) => {
    atual = (n + total) % total;
    quadrados.forEach((q) => {
      const sim = Number(q.dataset.afirmacao) === atual;
      q.classList.toggle('ativa', sim);
      q.setAttribute('aria-pressed', String(sim));
    });
    percurso.querySelectorAll<SVGElement>('[data-linha]').forEach((l) => l.classList.toggle('ativa', Number(l.dataset.linha) === atual));
    percurso.querySelectorAll<HTMLElement>('[data-detalhe]').forEach((d) => (d.hidden = Number(d.dataset.detalhe) !== atual));
  };
  // Sem script, cada quadrado é um link para a afirmação na página da verificação.
  quadrados.forEach((q) => {
    q.setAttribute('role', 'button');
    q.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      escolher(Number(q.dataset.afirmacao));
      // No telemóvel, a explicação fica fora do ecrã.
      percurso.querySelector('.detalhe')!.scrollIntoView({ block: 'nearest' });
    });
    q.addEventListener('keydown', (e) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      escolher(Number(q.dataset.afirmacao));
    });
  });
  percurso.querySelector<HTMLElement>('[data-navegar]')!.hidden = false;
  percurso.querySelectorAll<HTMLElement>('[data-passo]').forEach((b) => b.addEventListener('click', () => escolher(atual + Number(b.dataset.passo))));
  escolher(atual);
}

// Calculadora do índice
const calc = document.querySelector<HTMLElement>('[data-calculadora]');
if (calc) {
  const MAXIMO = 30;
  const $ = (s: string) => calc.querySelector<HTMLElement>(s)!;
  const exemplos = [...calc.querySelectorAll<HTMLButtonElement>('[data-exemplo]')];
  const radios = [...calc.querySelectorAll<HTMLInputElement>('[name=central]')];
  let contagem = {} as Record<Classificacao, number>;
  let central = '' as '' | 'enganadora' | 'incorreta';
  const pintar = () => {
    const lista = CLASSIFICACOES.flatMap((c) =>
      Array.from({ length: contagem[c] }, (_, i) => ({ classificacao: c, central: i === 0 && c === central })),
    );
    const r = calcularIndice(lista);
    for (const c of CLASSIFICACOES) {
      const linha = $(`[data-classe=${c}]`);
      linha.querySelector('output')!.textContent = String(contagem[c]);
      linha.querySelector<HTMLButtonElement>('[data-soma="-1"]')!.disabled = contagem[c] === 0;
      linha.querySelector<HTMLButtonElement>('[data-soma="1"]')!.disabled = contagem[c] === MAXIMO;
      const t = TERCOS_POR_CLASSE[c];
      linha.querySelector('[data-parcela]')!.textContent = c === 'nao-verificavel' ? 'não conta' : `× ${fracao(t)} = ${fracao(t * contagem[c])}`;
    }
    radios.forEach((x) => (x.checked = x.value === central));
    $('[data-com-indice]').hidden = r.indice === null;
    $('[data-sem-indice]').hidden = r.indice !== null;
    if (r.indice === null || r.exato === null) {
      $('[data-conta]').textContent = `${r.verificaveis} de ${r.total} afirmações são verificáveis.`;
      $('[data-regra]').textContent = r.total ? 'Com menos de metade, a página não mostra índice.' : 'Junte afirmações para calcular.';
      return;
    }
    const antes = Math.round(r.exato * 2) / 2;
    $('[data-indice]').textContent = numero(r.indice);
    const cheios = segmentos(r.indice);
    const perdidos = segmentos(antes);
    calc.querySelectorAll('.segmentos i').forEach((s, i) => {
      s.className = cheios[i] !== 'vazio' ? cheios[i] : perdidos[i] !== 'vazio' ? `perdido ${perdidos[i]}` : 'vazio';
    });
    const soma = fracao(Math.round(r.pontos * 3));
    const exato = numero(r.exato);
    $('[data-conta]').textContent = `${soma.includes('+') || soma.includes('/') ? `(${soma})` : soma} ÷ ${r.verificaveis} × ${INDICE_MAXIMO} ${Math.abs(r.exato * 100 - Math.round(r.exato * 100)) < 1e-9 ? '=' : '≈'} ${exato}. O meio ponto mais próximo é ${numero(antes)}.`;
    $('[data-regra]').textContent = r.limite
      ? `O título ou a tese é ${r.limite.classificacao === 'incorreta' ? 'incorreto' : 'enganador'}: o índice não passa de ${r.limite.maximo}.${r.limitado ? ` Desce de ${numero(antes)} para ${numero(r.indice)}.` : ' Aqui, o limite não altera o resultado.'}`
      : 'O título e a tese não têm erro: não há limite.';
  };
  const livre = () => exemplos.forEach((e) => e.setAttribute('aria-pressed', 'false'));
  const carregar = (b: HTMLButtonElement) => {
    ({ contagem, central } = JSON.parse(b.dataset.exemplo!));
    exemplos.forEach((e) => e.setAttribute('aria-pressed', String(e === b)));
    pintar();
  };
  exemplos.forEach((b) => b.addEventListener('click', () => carregar(b)));
  calc.querySelectorAll<HTMLElement>('[data-soma]').forEach((b) =>
    b.addEventListener('click', () => {
      const c = b.closest<HTMLElement>('[data-classe]')!.dataset.classe as Classificacao;
      contagem[c] = Math.min(MAXIMO, Math.max(0, contagem[c] + Number(b.dataset.soma)));
      if (c === central && contagem[c] === 0) central = '';
      livre();
      pintar();
    }),
  );
  radios.forEach((x) =>
    x.addEventListener('change', () => {
      central = x.value as typeof central;
      if (central && contagem[central] === 0) contagem[central] = 1;
      livre();
      pintar();
    }),
  );
  carregar(exemplos[0]);
  calc.hidden = false;
}
