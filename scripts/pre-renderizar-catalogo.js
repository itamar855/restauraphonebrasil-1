// Copia o catálogo montado pelo JavaScript para dentro do index.html.
// Assim robôs de busca e de IA (que não rodam JavaScript) enxergam os modelos.
// Rode depois de mudar os aparelhos em assets/app.js, com o site servido localmente:
//   python3 -m http.server 8080   (em outro terminal)
//   node scripts/pre-renderizar-catalogo.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const url = process.argv[2] || 'http://localhost:8080/';
  const file = path.join(__dirname, '..', 'index.html');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  // Ignora configurações salvas no navegador: usa só o catálogo padrão do código
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await page.route(/supabase/, route => route.abort());
  await page.goto(url, { waitUntil: 'networkidle' });
  const html = await page.$eval('#vitrineGrid', el => el.innerHTML.trim());
  await browser.close();
  if (!html.includes('model-row')) throw new Error('Catálogo não foi renderizado');

  const src = fs.readFileSync(file, 'utf8');
  const re = /<!-- catalogo:inicio -->[\s\S]*?<!-- catalogo:fim -->/;
  if (!re.test(src)) throw new Error('Marcadores do catálogo não encontrados no index.html');
  fs.writeFileSync(file, src.replace(re, `<!-- catalogo:inicio -->\n${html}\n<!-- catalogo:fim -->`));
  console.log(`Catálogo pré-renderizado: ${(html.match(/class="model-row/g) || []).length} modelos`);
})();
