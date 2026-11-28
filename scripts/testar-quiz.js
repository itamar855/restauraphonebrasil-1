// Testa os quizzes no celular (iPhone 13) e mostra a mensagem que iria para o WhatsApp.
// Uso: node scripts/testar-quiz.js <url> <pasta-de-saida>
const { chromium, devices } = require('playwright');

(async () => {
  const [url = 'http://localhost:8080/', outDir = 'prints'] = process.argv.slice(2);
  require('fs').mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => { try { localStorage.setItem('restaura_cookies_accepted', 'true'); } catch (e) {} });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(e => errs.push(String(e)));

  const shot = async name => page.screenshot({ path: `${outDir}/${name}.png` });
  const pick = async text => {
    await page.locator('.quiz-option-card', { hasText: text }).first().click();
    await page.waitForTimeout(350);
  };
  const typeName = async name => {
    await page.fill('#quizCustomerNameInput', name);
    await page.click('#quizNextBtn');
    await page.waitForTimeout(300);
  };
  const readMessage = async () => {
    const href = await page.getAttribute('#quizFinishWhatsappBtn', 'href');
    const u = new URL(href);
    return `para: ${u.pathname.slice(1)}\n` + u.searchParams.get('text');
  };

  // Catálogo: filtros e contagem de cards
  await page.locator('#vitrine').scrollIntoViewIfNeeded();
  const grupos = await page.$$eval('.catalog-group-title', els => els.map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  console.log('Grupos do catálogo:', grupos);
  for (const f of ['apple', 'samsung', 'xiaomi', 'seminovos', 'all']) {
    await page.click(`.catalog-tab[data-filter="${f}"]`);
    const n = await page.$$eval('.model-row', els => els.length);
    console.log(`Filtro ${f}: ${n} linhas`);
  }
  const alturaCatalogo = await page.$eval('#vitrine', el => Math.round(el.getBoundingClientRect().height));
  console.log(`Altura da seção do catálogo (tudo fechado): ${alturaCatalogo}px`);
  await page.locator('.catalog-group').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -90));
  await shot('catalogo-fechado');

  // Abre o iPhone 15 e escolhe a versão Pro Max
  const row15 = page.locator('.model-row', { has: page.locator('.model-row-title', { hasText: /^iPhone 15/ }) });
  await row15.locator('summary').click();
  await page.waitForTimeout(300);
  await row15.locator('.variant-option', { hasText: '15 Pro Max' }).click();
  console.log('Destaques do 15 Pro Max:', await row15.locator('.model-highlights li').allTextContents());
  // Abrir outra linha fecha a anterior
  const row16 = page.locator('.model-row', { has: page.locator('.model-row-title', { hasText: /^iPhone 16/ }) });
  await row16.locator('summary').click();
  await page.waitForTimeout(300);
  console.log('Linhas abertas após abrir o 16:', await page.$$eval('.model-row[open]', els => els.length));
  await row16.locator('summary').click();
  await row15.locator('summary').click();
  await page.waitForTimeout(300);
  await row15.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -120));
  await shot('catalogo-aberto');

  // 1) Compra a partir do iPhone 15 Pro Max, com troca
  await row15.locator('.btn-product-quiz').click();
  await page.waitForTimeout(400);
  await typeName('Ana');
  await shot('quiz-compra-condicao');
  await pick('256 GB');
  await pick('Sim! Quero dar meu aparelho');
  await pick('Apple iPhone');
  await pick('iPhone 12 ou 12 Pro');
  await pick('Marcas Leves');
  await pick('Pix');
  await pick('comprar hoje');
  await pick('Vila Eulália');
  await shot('quiz-compra-resumo');
  console.log('\n===== MENSAGEM COMPRA (catálogo) =====\n' + await readMessage());
  await page.click('#quizCloseBtn');

  // 2) Manutenção pelo botão do topo
  await page.locator('.hero-ctas .open-repair-quiz').click();
  await page.waitForTimeout(400);
  await typeName('João');
  await pick('Apple iPhone');
  await pick('iPhone 13 /');
  await pick('Tela Quebrada');
  await pick('Tela preta');
  await pick('Nunca foi aberto');
  await pick('Urgente');
  await pick('Santa Luzia');
  await shot('quiz-reparo-resumo');
  console.log('\n===== MENSAGEM MANUTENÇÃO =====\n' + await readMessage());

  if (errs.length) console.log('\nERROS:', errs);
  await browser.close();
})();
