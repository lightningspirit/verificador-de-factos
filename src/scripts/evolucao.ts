import { anosDoEixo, desenhar, escreverMarca, lerAno, ultimoComDados, type Serie, type TipoGrafico } from '../lib/evolucao';

const novo = (nome: string, atributos: Record<string, string>, texto = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', nome);
  for (const [a, v] of Object.entries(atributos)) e.setAttribute(a, v);
  e.textContent = texto;
  return e;
};

for (const raiz of document.querySelectorAll<HTMLElement>('[data-evolucao]')) {
  const { tipo, inicio, series, detalhes, taxas } = JSON.parse(raiz.dataset.evolucao!) as {
    tipo: TipoGrafico; inicio: number; series: Serie[]; detalhes?: ({ nome: string; valores: Serie } | null)[]; taxas?: Serie[];
  };
  const um = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
  const todos = <T extends Element>(s: string) => [...raiz.querySelectorAll<T>(s)];
  const fim = inicio + series[0].length - 1;
  const escolhaBase = raiz.querySelector<HTMLSelectElement>('[data-base]');
  const cursor = um<HTMLInputElement>('[data-cursor]');
  const plano = um<SVGSVGElement>('[data-plano]');
  const base = () => Number(escolhaBase?.value ?? inicio);
  let d = desenhar(tipo, series, inicio, base());

  const mostrarAno = () => {
    const ano = Number(cursor.value);
    const i = ano - base();
    um('[data-ano]').textContent = String(ano);
    um('[data-periodo]').textContent = tipo === 'indice' ? `Variação de ${base()} a ${ano}` : `Em ${ano}`;
    const x = `${(100 * i) / (fim - base())}%`;
    for (const a of ['x1', 'x2']) um('[data-linha-cursor]').setAttribute(a, x);
    series.forEach((s, n) => {
      const ponto = um(`[data-ponto="${n}"]`);
      // Num ano sem dados, o ponto fica no último ano que os tem.
      const lido = d.pontos[n][ultimoComDados(s, ano - inicio, base() - inicio) - (base() - inicio)];
      ponto.toggleAttribute('hidden', !lido);
      if (lido) {
        ponto.setAttribute('cx', `${lido.x}%`);
        ponto.setAttribute('cy', `${lido.y}%`);
      }
      um(`[data-valor="${n}"]`).textContent = lerAno(tipo, s, ano, inicio, base());
      const detalhe = detalhes?.[n];
      if (detalhe) um(`[data-detalhe="${n}"]`).textContent = lerAno('numero', detalhe.valores, ano, inicio, base(), detalhe.nome);
    });
    taxas?.forEach((t, k) => (um(`[data-taxa="${k}"]`).textContent = lerAno('decimal', t, ano, inicio, base())));
  };
  const mostrarBase = () => {
    d = desenhar(tipo, series, inicio, base());
    cursor.min = String(base());
    if (tipo === 'indice') um('[data-unidade]').textContent = `${base()} = 100`;
    um('[data-valores]').replaceChildren(...d.marcas.map((m) => novo('text', { x: '100%', y: `${m.y}%`, dy: '4', 'text-anchor': 'end' }, escreverMarca(tipo, m.valor))));
    um('[data-marcas]').replaceChildren(...d.marcas.map((m) => novo('line', { class: 'ev-marca', x1: '0', x2: '100%', y1: `${m.y}%`, y2: `${m.y}%` })));
    um('[data-anos]').replaceChildren(
      ...anosDoEixo(base(), fim).map((a, i, l) =>
        novo('text', { x: `${(100 * (a - base())) / (fim - base())}%`, y: '14', 'text-anchor': i === 0 ? 'start' : i === l.length - 1 ? 'end' : 'middle' }, String(a)),
      ),
    );
    um('[data-soltos]').replaceChildren(
      ...d.soltos.flatMap((l, n) => l.map((p) => novo('circle', { class: um(`[data-serie="${n}"]`).getAttribute('class')!, cx: `${p.x}%`, cy: `${p.y}%`, r: '3' }))),
    );
    for (const m of todos<SVGElement>('[data-marco-ano]')) {
      const ano = Number(m.dataset.marcoAno);
      m.toggleAttribute('hidden', ano < base());
      for (const e of m.children) for (const a of e.tagName === 'text' ? ['x'] : ['x1', 'x2']) e.setAttribute(a, `${(100 * (ano - base())) / (fim - base())}%`);
    }
    d.linhas.forEach((l, n) => um(`[data-serie="${n}"]`).setAttribute('d', l));
    mostrarAno();
  };
  const mostrarEscolha = () => {
    const escolhida = todos<HTMLInputElement>('[data-comparar]').find((e) => e.checked)?.value;
    if (!escolhida) return;
    for (const e of todos<HTMLElement | SVGElement>('[data-serie], [data-ponto], [data-linha], [data-chave]')) {
      const n = e.dataset.serie ?? e.dataset.ponto ?? e.dataset.linha ?? e.dataset.chave;
      if (n !== '0') e.setAttribute('class', n === escolhida ? 'segunda' : 'resto');
    }
  };
  // Um toque no gráfico escolhe o ano mais próximo.
  const apontar = (e: PointerEvent) => {
    const { left, width } = plano.getBoundingClientRect();
    cursor.value = String(Math.round(base() + ((e.clientX - left) / width) * (fim - base())));
    mostrarAno();
  };
  plano.addEventListener('pointerdown', apontar);
  plano.addEventListener('pointermove', (e) => (e.pointerType === 'mouse' || e.buttons) && apontar(e));
  cursor.addEventListener('input', mostrarAno);
  escolhaBase?.addEventListener('input', mostrarBase);
  // Uma data assinalada leva o cursor ao seu ano. Se não está à vista, o gráfico volta ao início.
  for (const b of todos<HTMLButtonElement>('[data-ir]')) {
    b.disabled = false;
    b.addEventListener('click', () => {
      if (Number(b.dataset.ir) < base() && escolhaBase) {
        escolhaBase.value = String(inicio);
        mostrarBase();
      }
      cursor.value = b.dataset.ir!;
      mostrarAno();
    });
  }
  for (const e of todos<HTMLInputElement>('[data-comparar]')) {
    e.hidden = false;
    e.addEventListener('input', mostrarEscolha);
  }
  um<HTMLElement>('[data-controlos]').hidden = false;
  mostrarBase();
  mostrarEscolha();
}
