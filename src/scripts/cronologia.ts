import { visivel, type MarcoFiltro } from '../lib/cronologia';

const raiz = document.querySelector<HTMLElement>('[data-cronologia]');
if (raiz) {
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const todos = <T extends HTMLElement>(s: string) => [...raiz.querySelectorAll<T>(s)];
  const botoes = todos<HTMLButtonElement>('[data-grupo]');
  const lua = raiz.querySelector<HTMLInputElement>('[data-so-lua]');
  const pessoas = raiz.querySelector<HTMLInputElement>('[data-so-pessoas]');
  const abrir = um<HTMLButtonElement>('[data-abrir]');
  const marcos = todos('[data-marco]').map((li) => ({
    li, detalhe: li.querySelector('details')!, dados: JSON.parse(li.dataset.marco!) as MarcoFiltro,
  }));
  const decadas = todos('[data-decada]');
  const modo = raiz.querySelector<HTMLButtonElement>('[data-modo-botao]');
  const tudo = () => raiz.dataset.modo !== 'resumo';
  const ligado = (b: HTMLElement) => b.getAttribute('aria-pressed') === 'true';
  const visiveis = () => marcos.filter((m) => !m.li.hidden);

  const botaoAbrir = () => {
    const vis = visiveis();
    const fechados = vis.length === 0 || vis.some((m) => !m.detalhe.open);
    abrir.textContent = fechados ? 'Abrir todos' : 'Fechar todos';
    abrir.dataset.abrir = fechados ? 'abrir' : 'fechar';
  };
  const filtrar = () => {
    const filtro = { grupos: new Set(botoes.filter(ligado).map((b) => b.dataset.grupo!)), lua: !!lua?.checked, pessoas: !!pessoas?.checked };
    for (const m of marcos) m.li.hidden = !visivel(m.dados, filtro, tudo());
    for (const d of decadas) d.hidden = !d.querySelector('[data-marco]:not([hidden])');
    const n = visiveis().length;
    um('[data-total]').textContent = String(n);
    um('[data-total-nome]').textContent = n === 1 ? 'marco' : 'marcos';
    um('[data-vazio]').hidden = n > 0;
    abrir.disabled = n === 0;
    um('[data-filtros]').hidden = !tudo();
    um('[data-criterio]').hidden = !tudo();
    botaoAbrir();
  };

  for (const b of botoes) b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(!ligado(b))); filtrar(); });
  for (const campo of [lua, pessoas]) campo?.addEventListener('input', filtrar);
  abrir.addEventListener('click', () => {
    const estado = abrir.dataset.abrir === 'abrir';
    for (const m of visiveis()) m.detalhe.open = estado;
    botaoAbrir();
  });
  for (const m of marcos) m.detalhe.addEventListener('toggle', botaoAbrir);

  // Os marcos aparecem à medida que a página desce. Sem movimento, se o leitor o pediu.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const visto = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); visto.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    raiz.classList.add('anima');
    for (const m of marcos) visto.observe(m.li);
  }

  // Fechada, a cronologia cabe antes dos dados da página. O botão abre a lista inteira, com os filtros.
  modo?.addEventListener('click', () => {
    const abre = !tudo();
    raiz.dataset.modo = abre ? 'tudo' : 'resumo';
    modo.setAttribute('aria-expanded', String(abre));
    modo.textContent = abre ? 'Ver só os marcos principais' : `Ver os ${marcos.length} marcos`;
    filtrar();
    // A lista muda de tamanho: o leitor volta ao início dela. Ao abrir, o teclado continua nos filtros.
    if (raiz.getBoundingClientRect().top < 0) raiz.scrollIntoView({ block: 'start' });
    if (abre) botoes[0]?.focus({ preventScroll: true });
  });
  const mais = raiz.querySelector<HTMLElement>('[data-mais]');
  if (mais) mais.hidden = false;

  filtrar();
}
