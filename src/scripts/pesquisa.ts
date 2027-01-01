import { CLASSIFICACOES, INDICE_MAXIMO, ROTULOS, type Classificacao } from '../lib/indice';
import { corresponde } from '../lib/pesquisa';

interface Dados { url: string; content: string; excerpt: string; meta: { title: string }; filters: Record<string, string[]> }
interface Resposta { results: { data(): Promise<Dados> }[]; filters: Record<string, Record<string, number>> }
interface Pagefind {
  filters(): Promise<unknown>;
  search(q: string, opcoes?: { filters: Record<string, string> }): Promise<Resposta>;
}
type Filtros = Record<string, string>;

const MINIMO = 2;
const POR_VEZ = 20;
const GRUPOS = [['mito', 'Mitos'], ['verificacao', 'Verificações'], ['afirmacao', 'Afirmações']] as const;
// Erros primeiro, como no resto do site.
const ORDEM: Classificacao[] = ['incorreta', 'enganadora', 'desatualizada', 'confirmada', 'nao-verificavel'];
const POR_ROTULO = new Map(CLASSIFICACOES.map((c) => [ROTULOS[c][0], c]));

// O índice de pesquisa só se descarrega quando o leitor usa a barra.
let motor: Promise<Pagefind> | undefined;
const carregar = () =>
  (motor ??= (async () => {
    const pagefind: Pagefind = await import(/* @vite-ignore */ new URL('/pagefind/pagefind.js', location.href).href);
    await pagefind.filters();
    return pagefind;
  })().catch((erro) => {
    motor = undefined;
    throw erro;
  }));

const el = (etiqueta: string, classe = '', texto = '') => {
  const e = document.createElement(etiqueta);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
};
const data = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

interface Grupo { nome: string; total: number; primeiros: Dados[]; mais(desde: number): Promise<Dados[]> }

async function procurar(q: string, filtros: Filtros, quantos: readonly number[]): Promise<Grupo[]> {
  const pagefind = await carregar();
  return Promise.all(
    GRUPOS.map(async ([tipo, nome], i) => {
      const { results } = await pagefind.search(q, { filters: { ...filtros, tipo } });
      const mais = (desde: number, n = POR_VEZ) => Promise.all(results.slice(desde, desde + n).map((r) => r.data()));
      const primeiros = await mais(0, quantos[i]);
      // Se nem os melhores resultados têm as palavras, o Pagefind encurtou-as e nenhum serve.
      const servem = primeiros.some((d) => corresponde(q, d.content));
      return { nome, total: servem ? results.length : 0, primeiros, mais };
    }),
  );
}

/** O Pagefind devolve o excerto com o texto escapado e só acrescenta <mark>. */
function excerto(html: string) {
  const p = el('p', 'r-excerto');
  p.append(...new DOMParser().parseFromString(html, 'text/html').body.childNodes, '…');
  return p;
}

function linha(d: Dados, curta: boolean) {
  const f = (k: string) => d.filters[k]?.[0] ?? '';
  const li = el('li');
  const lado = el('div');
  const corpo = el('div', 'r-corpo');
  const titulo = el('h3');
  const link = el('a', '', d.meta.title) as HTMLAnchorElement;
  link.href = d.url;
  titulo.append(link);
  corpo.append(titulo);
  if (!curta) corpo.append(excerto(d.excerpt));
  const origem = [f('orgao'), data(f('data'))];
  const classe = () => el('span', `classe ${POR_ROTULO.get(f('classificacao'))}`, f('classificacao'));
  if (f('tipo') === 'mito') {
    lado.append(classe());
    corpo.append(el('p', 'nota', `${f('tema')} · Verificado a ${data(f('data'))}`));
  } else if (f('tipo') === 'verificacao') {
    const indice = el('p', 'r-indice', f('indice') ? '' : 'Sem índice');
    if (f('indice')) indice.append(el('span', 'so-leitor', 'Índice de rigor: '), el('strong', '', f('indice')), ` de ${INDICE_MAXIMO}`);
    lado.append(indice);
    corpo.append(el('p', 'nota', [f('tema'), ...origem].join(' · ')));
  } else {
    lado.append(classe());
    corpo.append(el('p', 'nota', curta ? f('orgao') : [`Em «${f('artigo')}»`, ...origem].join(' · ')));
  }
  li.append(lado, corpo);
  return li;
}

function seccao(g: Grupo, curta: boolean) {
  const s = el('section', 'r-grupo');
  const h = el('h2', '', `${g.nome} `);
  h.append(el('span', 'nota', String(g.total)));
  const ul = el('ul');
  ul.append(...g.primeiros.map((d) => linha(d, curta)));
  s.append(h, ul);
  if (!curta && g.total > POR_VEZ) {
    let vistos = POR_VEZ;
    const b = el('button', '', 'Mostrar mais') as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', async () => {
      const novos = (await g.mais(vistos)).map((d) => linha(d, false));
      vistos += POR_VEZ;
      ul.append(...novos);
      novos[0]?.querySelector('a')?.focus();
      b.hidden = vistos >= g.total;
    });
    s.append(b);
  }
  return s;
}

const resumo = (q: string, [m, v, a]: Grupo[]) => {
  const termo = `«${q.replace(/[«»]/g, '')}»`;
  const mitos = m.total ? `${contar(m.total, 'mito', 'mitos')}, ` : '';
  return m.total + v.total + a.total === 0
    ? `Sem resultados para ${termo}.`
    : `${mitos}${contar(v.total, 'verificação', 'verificações')} e ${contar(a.total, 'afirmação', 'afirmações')} para ${termo}.`;
};
const INDISPONIVEL = 'A pesquisa não está disponível. Recarregue a página para tentar de novo.';

/** Liga a caixa de texto a uma pesquisa e ignora as respostas que chegam fora de ordem. */
function ligar(input: HTMLInputElement, pesquisar: (q: string, atual: () => boolean) => Promise<void>, falhar: () => void) {
  let vez = 0;
  return async () => {
    const minha = ++vez;
    const atual = () => minha === vez;
    try {
      await pesquisar(input.value.trim(), atual);
    } catch {
      if (atual()) falhar();
    }
  };
}

function painel(form: HTMLFormElement, input: HTMLInputElement) {
  const caixa = form.parentElement!;
  const estado = caixa.querySelector<HTMLElement>('[role="status"]')!;
  const lista = caixa.querySelector<HTMLElement>('.painel')!;
  // Depois do «#», o texto não segue para o servidor.
  const destino = () => `/pesquisa/#q=${encodeURIComponent(input.value.trim())}`;
  const dizer = (texto: string) => {
    lista.replaceChildren(el('p', 'nota vazio', texto));
    estado.textContent = texto;
    lista.hidden = false;
  };
  const fechar = () => (lista.hidden = true);
  const ir = ligar(
    input,
    async (q, atual) => {
      if (q.length < MINIMO) {
        estado.textContent = '';
        fechar();
        return;
      }
      const grupos = await procurar(q, {}, [1, 2, 4]);
      if (!atual()) return;
      const total = grupos.reduce((s, g) => s + g.total, 0);
      if (total === 0) return dizer(resumo(q, grupos));
      const todos = el('a', 'ver-todos', total === 1 ? 'Ver o resultado' : `Ver os ${total} resultados`) as HTMLAnchorElement;
      todos.href = destino();
      lista.replaceChildren(...grupos.filter((g) => g.total).map((g) => seccao(g, true)), todos);
      estado.textContent = resumo(q, grupos);
      lista.hidden = false;
    },
    () => dizer(INDISPONIVEL),
  );
  input.addEventListener('input', ir);
  input.addEventListener('focus', () => {
    carregar().catch(() => {});
    if (input.value && lista.hidden) ir();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) location.href = destino();
  });
  caixa.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || lista.hidden) return;
    e.preventDefault();
    if (document.activeElement !== input) input.focus();
    fechar();
  });
  caixa.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !caixa.contains(e.relatedTarget as Node)) fechar();
  });
  document.addEventListener('click', (e) => {
    if (!caixa.contains(e.target as Node)) fechar();
  });
}

function pagina(form: HTMLFormElement, input: HTMLInputElement) {
  const total = document.querySelector<HTMLElement>('#total')!;
  const filtrosEl = document.querySelector<HTMLElement>('#filtros')!;
  const achados = document.querySelector<HTMLElement>('#achados')!;
  const caixa = achados.parentElement!;
  const escolhas: Filtros = {};
  const grupos = [
    { chave: 'classificacao', nome: 'Classificação', opcoes: ORDEM.map((c) => ROTULOS[c][0]) },
    { chave: 'tema', nome: 'Categoria', opcoes: null },
  ];

  const filtro = (chave: string, nome: string, valores: string[], n: Record<string, number>) => {
    const grupo = el('fieldset');
    grupo.append(el('legend', '', nome));
    for (const v of valores.filter((v) => n[v] || escolhas[chave] === v)) {
      const b = el('button', chave === 'classificacao' ? `com-cor ${POR_ROTULO.get(v)}` : '', v) as HTMLButtonElement;
      b.type = 'button';
      b.dataset.filtro = `${chave}:${v}`;
      b.setAttribute('aria-pressed', String(escolhas[chave] === v));
      b.append(el('span', 'nota', String(n[v] ?? 0)));
      b.addEventListener('click', async () => {
        if (escolhas[chave] === v) delete escolhas[chave];
        else escolhas[chave] = v;
        await ir();
        filtrosEl.querySelector<HTMLElement>(`[data-filtro="${CSS.escape(`${chave}:${v}`)}"]`)?.focus();
      });
      grupo.append(b);
    }
    return grupo;
  };

  const ir = ligar(
    input,
    async (q, atual) => {
      history.replaceState(null, '', q ? `#q=${encodeURIComponent(q)}` : location.pathname);
      if (q.length < MINIMO) {
        total.textContent = 'Escreva pelo menos duas letras.';
        caixa.hidden = true;
        return;
      }
      const pagefind = await carregar();
      const [resultados, ...contagens] = await Promise.all([
        procurar(q, escolhas, GRUPOS.map(() => POR_VEZ)),
        // Cada grupo conta com os filtros dos outros grupos, para o leitor poder trocar de opção.
        ...grupos.map(async ({ chave }) => {
          const { [chave]: _, ...outros } = escolhas;
          return (await pagefind.search(q, { filters: outros })).filters[chave] ?? {};
        }),
      ]);
      if (!atual()) return;
      const ha = resultados.some((g) => g.total);
      total.textContent = resumo(q, resultados);
      filtrosEl.replaceChildren(
        ...grupos.map(({ chave, nome, opcoes }, i) =>
          filtro(chave, nome, opcoes ?? Object.keys(contagens[i]).sort((a, b) => a.localeCompare(b, 'pt')), contagens[i]),
        ),
      );
      achados.replaceChildren(...resultados.filter((g) => g.total).map((g) => seccao(g, false)));
      caixa.hidden = !ha && Object.keys(escolhas).length === 0;
    },
    () => {
      total.textContent = INDISPONIVEL;
      caixa.hidden = true;
    },
  );
  const doEndereco = () => {
    input.value = new URLSearchParams(location.hash.slice(1)).get('q') ?? '';
    ir();
  };
  input.addEventListener('input', ir);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ir();
  });
  addEventListener('hashchange', doEndereco);
  doEndereco();
}

document.querySelectorAll<HTMLFormElement>('[data-pesquisa]').forEach((form) => {
  const input = form.querySelector('input')!;
  (form.dataset.pesquisa === 'pagina' ? pagina : painel)(form, input);
});
