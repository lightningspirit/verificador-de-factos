import { existsSync, readFileSync } from 'node:fs';
import { dist, expect, paginaCom, paginas, primeiraEm, test } from './base';

const verificacao = paginaCom('id="guardar"');
const PAGINAS = [
  '/', '/noticias/', '/afirmacoes/', '/guardados/', '/pesquisa/', '/metodo/', verificacao,
  ...['/tematicas/', '/mitos/', '/glossario/'].flatMap((s) => [s, primeiraEm(s)]),
];
for (const link of PAGINAS) {
  test(`abre sem erros: ${link}`, async ({ page }) => {
    await page.goto(link, { waitUntil: 'load' });
    await expect(page.locator('h1').first()).toBeVisible();
    // O script do site correu: sem ele, este botão fica escondido.
    await expect(page.locator('#tema')).toBeVisible();
  });
}

test('método: o diagrama muda de afirmação', async ({ page }) => {
  await page.goto('/metodo/');
  const aberta = page.locator('[data-detalhe]:visible');
  const quadrado = (n: number) => page.locator(`[data-afirmacao="${n}"]`);
  await expect(aberta).toHaveCount(1);
  await quadrado(0).click();
  await expect(aberta).toContainText('Afirmação 1 de');
  await expect(quadrado(0)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Seguinte' }).click();
  await expect(aberta).toContainText('Afirmação 2 de');
  await page.getByRole('button', { name: 'Anterior' }).click();
  await quadrado(2).press('Space');
  await expect(aberta).toContainText('Afirmação 3 de');
  await expect(page).toHaveURL(/\/metodo\/$/);
});

test('método: a calculadora recalcula o índice', async ({ page }) => {
  await page.goto('/metodo/');
  const calc = page.locator('[data-calculadora]');
  await expect(calc).toBeVisible();
  // Começa vazia: quem lê põe os números que quiser.
  await expect(calc.locator('output')).toHaveText(['0', '0', '0', '0', '0']);
  await expect(calc.locator('[data-sem-indice]')).toHaveText('Junte afirmações');
  const por = async (classe: string, alvo: number) => {
    const linha = calc.locator(`[data-classe=${classe}]`);
    const falta = alvo - Number(await linha.locator('output').textContent());
    for (let i = 0; i < Math.abs(falta); i++) await linha.locator(`[data-soma="${Math.sign(falta)}"]`).click();
    await expect(linha.locator('output')).toHaveText(String(alvo));
  };
  for (const [classe, n] of Object.entries({ confirmada: 8, desatualizada: 0, enganadora: 1, incorreta: 0, 'nao-verificavel': 0 })) await por(classe, n);
  await calc.getByRole('radio', { name: 'Sem erro' }).check();
  await expect(calc.locator('[data-indice]')).toHaveText('8,5');
  await calc.getByRole('radio', { name: 'Enganador' }).check();
  await expect(calc.locator('[data-indice]')).toHaveText('6');
  await calc.getByRole('radio', { name: 'Incorreto' }).check(); // junta uma incorreta
  await expect(calc.locator('[data-indice]')).toHaveText('4');
  await por('confirmada', 0);
  await expect(calc.locator('[data-sem-indice]')).toBeVisible();
  await expect(calc.locator('[data-sem-indice]')).toHaveText('Sem índice');
  await calc.getByRole('button', { name: 'Limpar' }).click();
  await expect(calc.locator('output')).toHaveText(['0', '0', '0', '0', '0']);
  await expect(calc.getByRole('radio', { name: 'Sem erro' })).toBeChecked();
});

test('método: a versão indicada numa verificação leva ao registo', async ({ page }) => {
  await page.goto(verificacao);
  await page.getByRole('link', { name: /^Versão \d/ }).click();
  await expect(page).toHaveURL(/\/metodo\/#versao-[\d.]+$/);
  await expect(page.locator(`[id="${new URL(page.url()).hash.slice(1)}"]`)).toBeInViewport();
});

test('pesquisa: o painel leva à página de resultados, e o filtro funciona', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('habitação');
  const painel = page.locator('.painel');
  await expect(painel.locator('h3 a').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(painel).toBeHidden();
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/\/pesquisa\/#q=/);
  const total = page.locator('#total');
  await expect(total).toContainText('para «habitação»');
  const antes = await total.textContent();
  const filtro = page.locator('[data-filtro^="classificacao:"]').first();
  await filtro.click();
  await expect(filtro).toHaveAttribute('aria-pressed', 'true');
  await expect(total).not.toHaveText(antes!);
});

test('glossário: um toque abre a definição e outro fecha-a', async ({ page }) => {
  await page.goto(paginaCom('data-termo='));
  const termo = page.locator('[data-termo]').first();
  const definicao = page.locator(`#termo-${await termo.getAttribute('data-termo')}`);
  await expect(definicao).toBeHidden();
  await termo.click();
  await expect(definicao).toBeVisible();
  await termo.click();
  await expect(definicao).toBeHidden();
});

test('guardar: a verificação aparece em Guardados e o link abre-a', async ({ page }) => {
  await page.goto(verificacao);
  await page.locator('#guardar').click();
  await expect(page.locator('#guardar')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/guardados/');
  await page.locator('[data-guardados] li a').click();
  await expect(page).toHaveURL(new RegExp(`${verificacao}$`));
  await page.goto('/guardados/');
  page.on('dialog', (d) => d.accept());
  await page.locator('#apagar').click();
  await expect(page.locator('[data-guardados] li')).toHaveCount(0);
});

test('modo escuro: a escolha mantém-se noutra página', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tema').click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await page.goto('/noticias/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(page.locator('#tema')).toHaveAttribute('aria-checked', 'true');
});

test('mito da nacionalidade: a situação dos pais muda o total de países', async ({ page }) => {
  await page.goto(paginaCom('data-nascimento'));
  const total = page.locator('[data-nascimento] [data-total]');
  const antes = Number(await total.textContent());
  await page.locator('#anos-residencia').fill('10');
  await page.locator('[data-permanente]').check();
  await expect(page.locator('[data-anos]')).toHaveText('10 anos');
  await expect.poll(async () => Number(await total.textContent())).toBeGreaterThan(antes);
});

test('mito da Lua: a cronologia abre inteira e os filtros mudam os marcos à vista', async ({ page }) => {
  await page.goto('/mitos/ida-a-lua-encenada/');
  const marcos = page.locator('[data-marco]:visible');
  const abrir = page.getByRole('button', { name: /^Ver os \d+ marcos$/ });
  await expect(abrir).toBeVisible();
  await expect(page.locator('[data-so-lua]')).toBeHidden();
  const principais = await marcos.count();
  await abrir.click();
  await expect.poll(() => marcos.count()).toBeGreaterThan(principais);
  const todos = await marcos.count();
  await page.locator('[data-so-lua]').check();
  await expect.poll(() => marcos.count()).toBeLessThan(todos);
  await expect(page.locator('[data-cronologia] [data-total]')).toHaveText(String(await marcos.count()));
  await page.getByRole('button', { name: 'Abrir todos' }).click();
  await expect(marcos.locator('details:not([open])')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ver só os marcos principais' }).click();
  await expect(marcos).toHaveCount(principais);
  await expect(page.locator('[data-so-lua]')).toBeHidden();
});

for (const [onde, link, prefixo] of [['temática', '/tematicas/cuba/', '#fonte-cronologia-'], ['mito das vacinas', '/mitos/vacinas-causam-autismo/', '#fonte-']]) test(`${onde}: a cronologia abre fechada e os assuntos mudam os marcos à vista`, async ({ page }) => {
  await page.goto(link);
  const marcos = page.locator('[data-marco]:visible');
  await expect(page.locator('[data-filtros]')).toBeHidden();
  const principais = await marcos.count();
  await page.getByRole('button', { name: /^Ver os \d+ marcos$/ }).click();
  await expect.poll(() => marcos.count()).toBeGreaterThan(principais);
  const todos = await marcos.count();
  const assunto = page.locator('[data-grupo]').first();
  await assunto.click();
  await expect(assunto).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => marcos.count()).toBeLessThan(todos);
  await expect(page.locator('[data-cronologia] [data-total]')).toHaveText(String(await marcos.count()));
  const fonte = marcos.locator(`a[href^="${prefixo}"]`).first();
  await expect(page.locator((await fonte.getAttribute('href'))!)).toHaveCount(1);
});

test('mito do 5G: a comparação e a escala mudam', async ({ page }) => {
  await page.goto(paginaCom('data-intensidade'));
  // Abre fechada, com as fontes principais. O botão mostra todas e os controlos.
  const linhas = page.locator('[data-emissor]:visible');
  const principais = await linhas.count();
  await page.getByRole('button', { name: /^Ver as \d+ fontes de radiação$/ }).click();
  await expect(linhas).toHaveCount(await page.locator('[data-emissor]').count());
  await page.getByRole('button', { name: 'Ver só as fontes principais' }).click();
  await expect(linhas).toHaveCount(principais);
  await page.getByRole('button', { name: /^Ver as \d+ fontes de radiação$/ }).click();
  const base = page.locator('[data-base]');
  const nova = (await base.locator('option:not(:checked)').first().getAttribute('value'))!;
  const vezes = page.locator(`[data-emissor="${nova}"] [data-vezes]`);
  await expect(vezes).not.toHaveText('comparação');
  await base.selectOption(nova);
  await expect(vezes).toHaveText('comparação');
  await expect(page.locator('[data-vezes]', { hasText: 'comparação' })).toHaveCount(1);
  await page.getByRole('radio', { name: 'Tamanho real' }).check();
  await expect(page.locator('[data-escala="real"][hidden]')).toHaveCount(0);
  await expect(page.locator('[data-escala="passos"]:not([hidden])')).toHaveCount(0);
});

test('mito dos salários: a medida muda a ordem e o botão mostra todos os países', async ({ page }) => {
  await page.goto(paginaCom('data-paises'));
  const linhas = page.locator('[data-pais]:visible');
  const principais = await linhas.count();
  const nomes = () => page.locator('[data-pais]').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.pais));
  const antes = await nomes();
  const base = page.locator('[data-lista] .base');
  const valor = (await base.locator('[data-valor]').textContent())!;
  await page.getByRole('radio', { name: 'Com o poder de compra' }).check();
  await expect(base.locator('[data-valor]')).not.toHaveText(valor);
  await expect(page.locator('p[data-frase]:visible')).toHaveText(/^Com o poder de compra/);
  expect(await nomes()).not.toEqual(antes);
  await page.getByRole('radio', { name: 'Em euros' }).check();
  await expect(base.locator('[data-valor]')).toHaveText(valor);
  expect(await nomes()).toEqual(antes);
  await page.getByRole('button', { name: /^Ver os \d+ países$/ }).click();
  await expect(linhas).toHaveCount(antes.length);
  await page.getByRole('button', { name: 'Ver só os países principais' }).click();
  await expect(linhas).toHaveCount(principais);
});

test('temática com números: o ano, a base e o país mudam os valores', async ({ page }) => {
  await page.goto('/tematicas/preco-das-casas/');
  const grafico = page.locator('[data-evolucao]').filter({ has: page.locator('[data-base]') }).filter({ has: page.locator('[data-comparar]') }).first();
  const valor = grafico.locator('[data-valor="0"]');
  const fim = await valor.textContent();
  const cursor = grafico.locator('[data-cursor]');
  await cursor.press('Home');
  await expect(valor).toHaveText('0%');
  await expect(grafico.locator('[data-ano]')).toHaveText((await cursor.getAttribute('min'))!);
  await cursor.press('End');
  await expect(valor).toHaveText(fim!);
  const linha = await grafico.locator('[data-serie="0"]').getAttribute('d');
  await grafico.locator('[data-base]').selectOption({ index: 0 });
  await expect(valor).not.toHaveText(fim!);
  await expect(grafico.locator('[data-serie="0"]')).not.toHaveAttribute('d', linha!);
  const outro = grafico.locator('[data-comparar]:not(:checked)').last();
  const n = await outro.getAttribute('value');
  await outro.check();
  await expect(grafico.locator(`[data-serie="${n}"]`)).toHaveClass('segunda');
  await expect(grafico.locator('path.segunda')).toHaveCount(1);
});

test('temática: um gráfico com séries de anos diferentes muda de início e vai às datas assinaladas', async ({ page }) => {
  await page.goto('/tematicas/ciencia-e-esperanca-de-vida/');
  const grafico = page.locator('#mortalidade-infantil');
  const portugal = grafico.locator('[data-valor="0"]');
  await grafico.getByRole('button', { name: /^1 ?1773/ }).click();
  await expect(grafico.locator('[data-ano]')).toHaveText('1773');
  await expect(portugal).toHaveText('Sem dados');
  await expect(grafico.locator('[data-ponto="0"]')).toBeHidden();
  await grafico.locator('[data-base]').selectOption('1910');
  await expect(grafico.locator('[data-marco-ano="1773"]')).toBeHidden();
  await expect(grafico.locator('[data-marco-ano="1965"]')).toHaveCount(1);
  await grafico.locator('[data-cursor]').press('Home');
  await grafico.locator('[data-cursor]').press('ArrowRight');
  await expect(portugal).toHaveText('133,9 (1910)');
});

test('temática com dois grupos: cada linha tem a frase escrita e o ano muda os números', async ({ page }) => {
  await page.goto('/tematicas/mortes-na-estrada/');
  const grafico = page.locator('#mortes-e-veiculos');
  await expect(grafico.locator('.ev-rotulo')).toHaveCount(4);
  const mortes = grafico.locator('[data-detalhe="0"]');
  const fim = await mortes.textContent();
  await grafico.locator('[data-cursor]').press('Home');
  await expect(mortes).not.toHaveText(fim!);
  await expect(mortes).toHaveText(/^\d+ mortes$/);
  await expect(grafico.locator('[data-taxa="0"]')).toHaveText(/^\d+,\d$/);
});

test('mito com gráfico: fica antes dos dados e o ano muda os valores', async ({ page }) => {
  await page.goto(paginaCom('data-evolucao', '/mitos/'));
  await expect(page.locator('.abertura + .seccao [data-evolucao]')).toHaveCount(1);
  const valor = page.locator('[data-valor="0"]');
  const fim = await valor.textContent();
  await page.locator('[data-cursor]').press('Home');
  await expect(valor).not.toHaveText(fim!);
});

test('mapa do site: tem todas as páginas, menos as que não devem ser indexadas', () => {
  const mapa = [...readFileSync(new URL('sitemap.xml', dist), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const esperadas = paginas.map((p) => p.link).filter((l) => !/\/pagina\/\d+\/$/.test(l) && !['/guardados/', '/pesquisa/'].includes(l));
  expect(mapa.sort()).toEqual(esperadas.sort());
});

test('partilha: cada página indica uma imagem que existe e dados estruturados válidos', () => {
  for (const { link, html } of paginas) {
    const imagem = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(imagem, link).toBeTruthy();
    expect(existsSync(new URL(`.${new URL(imagem!).pathname}`, dist)), `${link}: ${imagem}`).toBe(true);
    const dados = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    if (dados) expect(JSON.parse(dados)['@graph'].length, link).toBeGreaterThan(0);
  }
});

test('o menu cabe numa linha no telemóvel, com a etiqueta «novo»', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Principal' });
  await expect(menu.getByRole('link', { name: 'Mitos novo' })).toBeVisible();
  const topos = await menu.getByRole('link').evaluateAll((links) => links.map((a) => (a as HTMLElement).offsetTop));
  expect(new Set(topos).size).toBe(1);
});
