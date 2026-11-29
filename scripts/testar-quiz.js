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
  const chip = async text => {
    await page.locator('.quiz-option-card.expanded .quiz-variant-chip', { hasText: new RegExp('^' + text + '$') }).first().click();
    await page.waitForTimeout(400);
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
  for (const f of ['apple', 'xiaomi', 'realme', 'samsung', 'seminovos', 'all']) {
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
  await shot('quiz-compra-cor');
  await page.locator('.quiz-option-card', { hasText: 'Tenho uma cor de preferência' }).click();
  await page.waitForTimeout(300);
  await shot('quiz-compra-cor-aberta');
  await chip('Azul');
  await pick('Sim! Quero dar meu aparelho');
  await pick('Apple iPhone');
  await page.locator('.quiz-option-card', { has: page.locator('strong', { hasText: /^iPhone 12$/ }) }).click();
  await page.waitForTimeout(300);
  await chip('iPhone 12 Pro Max');
  await pick('Marcas Leves');
  await pick('Pix');
  await pick('comprar hoje');
  await pick('Vila Eulália');
  await shot('quiz-compra-resumo');
  console.log('\n===== MENSAGEM COMPRA (catálogo) =====\n' + await readMessage());
  await page.click('#quizCloseBtn');

  // 1b) Compra pelo botão do topo: iPhone 13 mini, sem preferência de cor, sem troca
  await page.evaluate(() => window.scrollTo(0, 0)); await page.locator('.hero-ctas .open-buy-quiz, .hero-ctas [class*=buy]').first().click();
  await page.waitForTimeout(400);
  await typeName('Duda');
  await pick('Linha Apple');
  await shot('quiz-compra-geracoes');
  console.log('Gerações no quiz de compra:', await page.$$eval('.quiz-option-card strong', els => els.map(e => e.textContent)));
  await page.locator('.quiz-option-card', { has: page.locator('strong', { hasText: /^iPhone 13$/ }) }).click();
  await page.waitForTimeout(300);
  await chip('iPhone 13 mini');
  await pick('128 GB');
  await pick('Sem preferência de cor');
  await pick('Não, quero apenas comprar');
  await pick('Pix');
  await pick('comprar hoje');
  await pick('Vila Eulália');
  console.log('\n===== MENSAGEM COMPRA (topo) =====\n' + await readMessage());
  await page.click('#quizCloseBtn');

  // 2) Manutenção pelo botão do topo: escolhe a geração e depois o modelo exato
  const openRepair = async name => {
    await page.locator('.hero-ctas .open-repair-quiz').click();
    await page.waitForTimeout(400);
    await typeName(name);
  };
  const finishRepair = async () => {
    await pick('Tela Quebrada');
    await pick('Tela preta');
    await pick('Nunca foi aberto');
    await pick('Urgente');
    await pick('Santa Luzia');
  };

  await openRepair('João');
  await pick('Apple iPhone');
  await page.locator('.quiz-option-card', { has: page.locator('strong', { hasText: /^iPhone 13$/ }) }).click();
  await page.waitForTimeout(300);
  await shot('quiz-reparo-modelo-exato');
  console.log('Modelos do iPhone 13:', await page.locator('.quiz-option-card.expanded .quiz-variant-chip').allTextContents());
  await chip('iPhone 13 Pro Max');
  await pick('Tela Quebrada');
  await pick('Tela preta');
  await pick('Nunca foi aberto');
  await pick('Urgente');
  await pick('Santa Luzia');
  await shot('quiz-reparo-resumo');
  console.log('\n===== MENSAGEM MANUTENÇÃO =====\n' + await readMessage());
  await page.click('#quizCloseBtn');

  // 3) Samsung que não está na lista: digita o modelo
  await openRepair('Carla');
  await pick('Samsung Galaxy');
  await page.locator('.quiz-option-card', { hasText: 'Outro modelo Samsung' }).click();
  await page.waitForTimeout(300);
  await page.fill('.quiz-option-card.expanded .quiz-exact-input', 'Galaxy M54');
  await page.locator('.quiz-option-card.expanded .quiz-exact-confirm').click();
  await page.waitForTimeout(400);
  await finishRepair();
  console.log('\n1ª linha (Samsung digitado): ' + (await readMessage()).split('\n')[1]);
  await page.click('#quizCloseBtn');

  // 4) Outra marca: etapa de texto
  await openRepair('Pedro');
  await pick('Outra marca');
  await page.fill('#quizCustomerNameInput', 'iPad 9ª geração');
  await page.click('#quizNextBtn');
  await page.waitForTimeout(300);
  await finishRepair();
  console.log('1ª linha (outra marca): ' + (await readMessage()).split('\n')[1]);
  await page.click('#quizCloseBtn');

  // 5) iPhone sem saber o modelo: escolhe pela aparência
  await openRepair('Rita');
  await pick('Apple iPhone');
  await page.locator('.quiz-option-card', { hasText: 'Não sei o modelo' }).click();
  await page.waitForTimeout(300);
  await shot('quiz-reparo-nao-sei');
  await chip('.*ilha.*');
  await finishRepair();
  console.log('1ª linha (iPhone, não sabe o modelo): ' + (await readMessage()).split('\n')[1]);
  await page.click('#quizCloseBtn');

  // 6) Samsung sem saber o modelo: um toque
  await openRepair('Lia');
  await pick('Samsung Galaxy');
  await pick('Não sei o modelo');
  await finishRepair();
  console.log('1ª linha (Samsung, não sabe o modelo): ' + (await readMessage()).split('\n')[1]);
  await page.click('#quizCloseBtn');

  // 7) Realme: escolhe a linha e o modelo exato
  await openRepair('Bia');
  await pick('Realme');
  await page.locator('.quiz-option-card', { has: page.locator('strong', { hasText: /^Realme C$/ }) }).click();
  await page.waitForTimeout(300);
  await chip('Realme C85 Pro');
  await finishRepair();
  console.log('1ª linha (Realme): ' + (await readMessage()).split('\n')[1]);

  if (errs.length) console.log('\nERROS:', errs);
  await browser.close();
})();
