import { comparar } from '../lib/intensidade';

const raiz = document.querySelector<HTMLElement>('[data-intensidade]');
if (raiz) {
  const todos = <T extends Element>(s: string) => [...raiz.querySelectorAll<T>(s)];
  const escolha = raiz.querySelector<HTMLSelectElement>('[data-base]')!;
  const escalas = todos<HTMLInputElement>('[name=escala]');
  const linhas = todos<HTMLElement>('[data-emissor]').map((li) => ({
    li, id: li.dataset.emissor!, valor: Number(li.dataset.valor), vezes: li.querySelector<HTMLElement>('[data-vezes]')!,
  }));
  const mostrar = () => {
    const base = linhas.find((l) => l.id === escolha.value)!;
    for (const l of linhas) {
      l.li.classList.toggle('base', l === base);
      l.vezes.textContent = l === base ? 'comparação' : comparar(l.valor, base.valor);
    }
    const escala = escalas.find((e) => e.checked)!.value;
    // No SVG não há a propriedade `hidden`: muda-se o atributo.
    for (const e of todos('[data-escala], [data-eixo], [data-legenda]')) {
      const d = (e as HTMLElement | SVGElement).dataset;
      e.toggleAttribute('hidden', (d.escala ?? d.eixo ?? d.legenda) !== escala);
    }
  };
  // Fechada, a infografia cabe antes dos dados da página. O botão abre as outras linhas e as notas.
  const modo = raiz.querySelector<HTMLButtonElement>('[data-modo-botao]');
  const essencial = () => linhas.find((l) => l.id === escolha.value)!.li.classList.contains('essencial');
  const inicial = escolha.value;
  const mudarModo = (abre: boolean) => {
    if (!modo) return;
    raiz.dataset.modo = abre ? 'tudo' : 'resumo';
    modo.setAttribute('aria-expanded', String(abre));
    modo.textContent = abre ? 'Ver só as fontes principais' : `Ver as ${linhas.length} fontes de radiação`;
  };
  modo?.addEventListener('click', () => {
    const abre = raiz.dataset.modo === 'resumo';
    mudarModo(abre);
    // A linha da comparação nunca fica escondida.
    if (!abre && !essencial()) { escolha.value = inicial; mostrar(); }
    if (raiz.getBoundingClientRect().top < 0) raiz.scrollIntoView({ block: 'start' });
  });
  escolha.addEventListener('input', () => { if (!essencial()) mudarModo(true); });
  const mais = raiz.querySelector<HTMLElement>('[data-mais]');
  if (mais) mais.hidden = false;
  for (const campo of [escolha, ...escalas]) campo.addEventListener('input', mostrar);
  raiz.querySelector<HTMLElement>('[data-controlos]')!.hidden = false;
  mostrar();
}
