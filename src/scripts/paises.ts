import { diferenca, milhares, ordenar, type Medida } from '../lib/paises';

const raiz = document.querySelector<HTMLElement>('[data-paises]');
if (raiz) {
  const um = <T extends Element>(s: string, de: Element = raiz) => de.querySelector<T>(s)!;
  const lista = um<HTMLElement>('[data-lista]');
  const maximo = Number(raiz.dataset.maximo);
  const linhas = [...lista.querySelectorAll<HTMLElement>('[data-pais]')].map((li) => ({
    li, nome: li.dataset.pais!, euros: Number(li.dataset.euros), poder: Number(li.dataset.poder), media: 'media' in li.dataset,
  }));
  const base = linhas.find((l) => l.nome === raiz.dataset.base)!;
  const media = linhas.find((l) => l.media)!;
  const pct = (v: number) => `${(100 * v) / maximo}%`;
  const mostrar = (medida: Medida) => {
    for (const l of ordenar(linhas, medida)) {
      um('[data-lugar]', l.li).textContent = l.lugar ? `${l.lugar}.º` : '';
      um('[data-valor]', l.li).textContent = milhares(l[medida]);
      um('[data-face]', l.li).textContent = l.nome === base.nome ? '' : diferenca(l[medida], base[medida]);
      um('[data-barra]', l.li).setAttribute('width', pct(l[medida]));
      for (const x of ['x1', 'x2']) um('[data-linha-media]', l.li).setAttribute(x, pct(media[medida]));
      lista.append(l.li);
    }
    for (const f of raiz.querySelectorAll<HTMLElement>('[data-frase]')) f.hidden = f.dataset.frase !== medida;
  };
  for (const campo of raiz.querySelectorAll<HTMLInputElement>('[name=medida]')) campo.addEventListener('input', () => mostrar(campo.value as Medida));
  um<HTMLElement>('[data-controlos]').hidden = false;

  // Fechada, a infografia cabe antes dos dados da página. O botão mostra todos os países.
  const botao = um<HTMLButtonElement>('[data-modo-botao]');
  const abrir = botao.textContent;
  botao.addEventListener('click', () => {
    const abre = raiz.dataset.modo === 'resumo';
    raiz.dataset.modo = abre ? 'tudo' : 'resumo';
    botao.setAttribute('aria-expanded', String(abre));
    botao.textContent = abre ? 'Ver só os países principais' : abrir;
    if (!abre && raiz.getBoundingClientRect().top < 0) raiz.scrollIntoView({ block: 'start' });
  });
  um<HTMLElement>('[data-mais]').hidden = false;
}
