import { CLASSIFICACOES, INDICE_MAXIMO, MINIMO_VERIFICAVEIS, MOTIVOS, calcularIndice, fracao, numero, pontosDe, segmentos, type Classificacao } from '../lib/indice';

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
  const limpar = calc.querySelector<HTMLButtonElement>('[data-limpar]')!;
  const radios = [...calc.querySelectorAll<HTMLInputElement>('[name=central]')];
  const vazia = () => Object.fromEntries(CLASSIFICACOES.map((c) => [c, 0])) as Record<Classificacao, number>;
  let contagem = vazia();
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
      const p = pontosDe(c);
      linha.querySelector('[data-parcela]')!.textContent = c === 'nao-verificavel' ? 'não conta' : `× ${fracao(p)} = ${fracao(p * contagem[c])}`;
    }
    limpar.disabled = r.total === 0;
    radios.forEach((x) => (x.checked = x.value === central));
    $('[data-com-indice]').hidden = r.indice === null;
    $('[data-sem-indice]').hidden = r.indice !== null;
    if (r.indice === null || r.exato === null || r.arredondado === null) {
      $('[data-sem-indice]').textContent = r.total ? 'Sem índice' : 'Junte afirmações';
      $('[data-conta]').textContent = r.total ? `Afirmações verificáveis: ${r.verificaveis} de ${r.total}.` : 'Use os botões + para dizer quantas afirmações há de cada classificação.';
      $('[data-regra]').textContent = r.total ? `${MOTIVOS[r.semIndice ?? 'metade']} A página não mostra índice.` : `O índice aparece a partir de ${MINIMO_VERIFICAVEIS} afirmações verificáveis.`;
      return;
    }
    const antes = r.arredondado;
    $('[data-indice]').textContent = numero(r.indice);
    const cheios = segmentos(r.indice);
    const perdidos = segmentos(antes);
    calc.querySelectorAll('.segmentos i').forEach((s, i) => {
      s.className = cheios[i] !== 'vazio' ? cheios[i] : perdidos[i] !== 'vazio' ? `perdido ${perdidos[i]}` : 'vazio';
    });
    const soma = fracao(r.pontos);
    const exato = numero(r.exato);
    $('[data-conta]').textContent = `${soma.includes('/') ? `(${soma})` : soma} ÷ ${r.verificaveis} × ${INDICE_MAXIMO} ${Math.abs(r.exato * 100 - Math.round(r.exato * 100)) < 1e-9 ? '=' : '≈'} ${exato}. O meio ponto mais próximo é ${numero(antes)}.`;
    $('[data-regra]').textContent = r.limite
      ? `O título ou a tese é ${r.limite.classificacao === 'incorreta' ? 'incorreto' : 'enganador'}: o índice não passa de ${r.limite.maximo}.${r.limitado ? ` Desce de ${numero(antes)} para ${numero(r.indice)}.` : ' Aqui, o limite não altera o resultado.'}`
      : 'O título e a tese não têm erro: não há limite.';
  };
  limpar.addEventListener('click', () => {
    contagem = vazia();
    central = '';
    pintar();
    // O botão fica desativado e perdia o foco.
    calc.querySelector<HTMLButtonElement>('[data-soma="1"]')!.focus();
  });
  calc.querySelectorAll<HTMLElement>('[data-soma]').forEach((b) =>
    b.addEventListener('click', () => {
      const c = b.closest<HTMLElement>('[data-classe]')!.dataset.classe as Classificacao;
      contagem[c] = Math.min(MAXIMO, Math.max(0, contagem[c] + Number(b.dataset.soma)));
      if (c === central && contagem[c] === 0) central = '';
      pintar();
    }),
  );
  radios.forEach((x) =>
    x.addEventListener('change', () => {
      central = x.value as typeof central;
      if (central && contagem[central] === 0) contagem[central] = 1;
      pintar();
    }),
  );
  pintar();
  calc.hidden = false;
}
