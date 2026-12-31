import { maisDeUmAno } from '../lib/datas';
import { alternar, contem, escrever, ler, type Guardado } from '../lib/guardados';

const armazem = {
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => localStorage.setItem(k, v),
};
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);

// Tema
const botaoTema = $<HTMLButtonElement>('#tema');
const escuroNoSistema = matchMedia('(prefers-color-scheme: dark)');
const escuro = () => (document.documentElement.dataset.tema ?? (escuroNoSistema.matches ? 'escuro' : 'claro')) === 'escuro';
const mostrarTema = () => {
  botaoTema?.setAttribute('aria-checked', String(escuro()));
};
if (botaoTema) {
  mostrarTema();
  botaoTema.hidden = false;
  escuroNoSistema.addEventListener('change', mostrarTema);
  botaoTema.addEventListener('click', () => {
    const tema = escuro() ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = tema;
    try {
      localStorage.setItem('tema', tema);
    } catch {}
    mostrarTema();
  });
}

// Aviso de artigo antigo: a idade conta-se no dia da visita, não no dia do build
document.querySelectorAll<HTMLElement>('[data-publicado]').forEach((aviso) => {
  if (maisDeUmAno(new Date(aviso.dataset.publicado!))) aviso.hidden = false;
});

// Guardar e copiar, na página de uma verificação
const acoes = $('#acoes');
if (acoes) {
  const estado = $('#estado')!;
  const item: Guardado = JSON.parse(acoes.dataset.item!);
  const guardar = $<HTMLButtonElement>('#guardar')!;
  const mostrar = () => {
    const sim = contem(ler(armazem), item.id);
    guardar.setAttribute('aria-pressed', String(sim));
    guardar.querySelector('span')!.textContent = sim ? 'Guardado neste browser' : 'Guardar neste browser';
  };
  acoes.hidden = false;
  mostrar();
  addEventListener('storage', mostrar);
  guardar.addEventListener('click', () => {
    const ok = escrever(armazem, alternar(ler(armazem), item));
    estado.textContent = ok ? '' : 'O browser não permitiu guardar. Copie o link em alternativa.';
    mostrar();
  });
  acoes.querySelectorAll<HTMLButtonElement>('[data-copiar]').forEach((b) =>
    b.addEventListener('click', async () => {
      const texto = b.dataset.copiar === 'link' ? location.href.split('#')[0] : `${b.dataset.copiar} ${location.href.split('#')[0]}`;
      try {
        await navigator.clipboard.writeText(texto);
        estado.textContent = 'Copiado.';
      } catch {
        estado.textContent = `Copie este texto: ${texto}`;
      }
    }),
  );
}

// Listas de guardados
const listas = document.querySelectorAll<HTMLElement>('[data-guardados]');
const pintar = () => {
  const guardados = ler(armazem);
  listas.forEach((caixa) => {
    const max = Number(caixa.dataset.guardados) || Infinity;
    const ul = caixa.querySelector('ul')!;
    ul.replaceChildren(
      ...guardados.slice(0, max).map((g) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        // Endereço permanente: redireciona para a categoria atual do artigo (ver src/lib/temas.ts).
        a.href = `/verificacoes/${g.id}/`;
        a.textContent = g.titulo;
        const nota = document.createElement('span');
        nota.className = 'nota';
        nota.textContent = g.indice === null ? 'Sem índice' : `Índice ${g.indice} de 9`;
        li.append(a, nota);
        return li;
      }),
    );
    caixa.querySelector<HTMLElement>('.vazio')!.hidden = guardados.length > 0;
    const gestao = caixa.querySelector<HTMLElement>('.gestao');
    if (gestao) gestao.hidden = guardados.length === 0;
  });
};
if (listas.length) {
  pintar();
  addEventListener('storage', pintar);
  $('#exportar')?.addEventListener('click', () => {
    const lista = ler(armazem).map((g) => ({ ...g, url: `${location.origin}/verificacoes/${g.id}/` }));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(lista, null, 2)], { type: 'application/json' }));
    a.download = 'verificacoes-guardadas.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#apagar')?.addEventListener('click', () => {
    if (confirm('Apagar todas as verificações guardadas neste browser?')) {
      escrever(armazem, []);
      pintar();
    }
  });
}
