import { expect, paginaCom, primeiraEm, test } from './base';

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
  await calc.locator('[data-exemplo]').nth(1).click();
  await expect(calc.locator('[data-exemplo]').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(calc.locator('[data-indice]')).toBeVisible();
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

test('mito da Lua: os filtros mudam os marcos à vista', async ({ page }) => {
  await page.goto(paginaCom('data-cronologia'));
  const marcos = page.locator('[data-marco]:visible');
  const todos = await marcos.count();
  await page.locator('[data-so-lua]').check();
  await expect.poll(() => marcos.count()).toBeLessThan(todos);
  await expect(page.locator('[data-cronologia] [data-total]')).toHaveText(String(await marcos.count()));
  await page.getByRole('button', { name: 'Abrir todos' }).click();
  await expect(marcos.locator('details:not([open])')).toHaveCount(0);
});

test('mito do 5G: a comparação e a escala mudam', async ({ page }) => {
  await page.goto(paginaCom('data-intensidade'));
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
