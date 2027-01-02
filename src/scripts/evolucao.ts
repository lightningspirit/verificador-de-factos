import { anosDoEixo, desenhar, escrever, escreverMarca, type TipoGrafico } from '../lib/evolucao';

const novo = (nome: string, atributos: Record<string, string>, texto = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', nome);
  for (const [a, v] of Object.entries(atributos)) e.setAttribute(a, v);
  e.textContent = texto;
  return e;
};

for (const raiz of document.querySelectorAll<HTMLElement>('[data-evolucao]')) {
  const { tipo, inicio, series, detalhes, taxas } = JSON.parse(raiz.dataset.evolucao!) as { tipo: TipoGrafico; inicio: number; series: number[][]; detalhes: (number[] | null)[]; taxas: number[][] };
  const um = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
  const todos = <T extends Element>(s: string) => [...raiz.querySelectorAll<T>(s)];
  const fim = inicio + Math.max(...series.map((s) => s.length)) - 1;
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
      const p = d.pontos[n][i];
      ponto.setAttribute('visibility', p ? 'visible' : 'hidden');
      ponto.setAttribute('cx', x);
      if (p) ponto.setAttribute('cy', `${p.y}%`);
      um(`[data-valor="${n}"]`).textContent = escrever(tipo, s[ano - inicio], s[base() - inicio]);
      if (detalhes[n]) um(`[data-detalhe="${n}"]`).textContent = escrever('numero', detalhes[n][ano - inicio], 1);
    });
    taxas.forEach((t, n) => (um(`[data-taxa="${n}"]`).textContent = escrever('taxa', t[ano - inicio], 1)));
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
  for (const e of todos<HTMLInputElement>('[data-comparar]')) {
    e.hidden = false;
    e.addEventListener('input', mostrarEscolha);
  }
  um<HTMLElement>('[data-controlos]').hidden = false;
  mostrarBase();
  mostrarEscolha();
}
