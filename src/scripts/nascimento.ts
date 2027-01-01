import { aoNascer, ESTADOS, type Pais } from '../lib/nascimento';

const raiz = document.querySelector<HTMLElement>('[data-nascimento]');
if (raiz) {
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const anos = um<HTMLInputElement>('input[type=range]');
  const permanente = um<HTMLInputElement>('[data-permanente]');
  const progenitor = um<HTMLInputElement>('[data-progenitor]');
  const paises = [...raiz.querySelectorAll<HTMLElement>('[data-pais]')].map((li) => ({
    li, estado: li.querySelector<HTMLElement>('[data-estado]')!, regra: JSON.parse(li.dataset.pais!) as Pais,
  }));
  const atalhos = [...raiz.querySelectorAll<HTMLElement>('.resumo-paises a')];
  const mostrar = () => {
    const n = Number(anos.value);
    const texto = n === 1 ? '1 ano' : `${n} anos`;
    um('[data-anos]').textContent = texto;
    anos.setAttribute('aria-valuetext', texto);
    const total = { sim: 0, declarar: 0, nao: 0 };
    for (const [i, { li, estado, regra }] of paises.entries()) {
      const e = aoNascer(regra, { anos: n, permanente: permanente.checked, progenitorNascido: progenitor.checked });
      li.className = e;
      atalhos[i].className = e;
      estado.textContent = ESTADOS[e];
      estado.hidden = false;
      total[e]++;
    }
    um('[data-total]').textContent = String(total.sim);
    um('[data-declarar]').textContent = String(total.declarar);
    um('[data-com-declaracao]').hidden = total.declarar === 0;
  };
  for (const campo of [anos, permanente, progenitor]) campo.addEventListener('input', mostrar);
  um('[data-situacao]').hidden = false;
  mostrar();
}
