// Tira prints do site simulando celulares (iPhone 13 e Galaxy S9+)
// e lista problemas comuns de layout mobile.
// Uso: node scripts/prints-celular.js <url> <pasta-de-saida> [prefixo] [secoes]
const { chromium, devices } = require('playwright');

(async () => {
  const [url = 'http://localhost:8080/', outDir = 'prints', prefix = 'site'] = process.argv.slice(2);
  require('fs').mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  // 4º argumento "desktop": tira os prints numa tela de computador (1280px) em vez dos celulares
  const telas = process.argv[5] === 'desktop'
    ? [['desktop', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }]]
    : [['iphone', devices['iPhone 13']], ['android', devices['Galaxy S9+']]];
  for (const [name, dev] of telas) {
    const ctx = await browser.newContext({ ...dev });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', m => m.type() === 'error' && errs.push(m.text()));
    page.on('requestfailed', r => errs.push('FALHOU ' + r.url()));
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(e => errs.push(String(e)));
    await page.waitForTimeout(1500);
    // rola a página para carregar imagens e animações
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const desc = e => e.tagName + '.' + (e.className || '').toString().slice(0, 40);
      const visivel = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const vazando = [...document.querySelectorAll('body *')]
        .filter(e => visivel(e) && e.getBoundingClientRect().right > vw + 1)
        .slice(0, 15).map(e => desc(e) + ' right=' + Math.round(e.getBoundingClientRect().right));
      const toquePequeno = [...document.querySelectorAll('a,button')]
        .filter(e => { const r = e.getBoundingClientRect(); return visivel(e) && (r.height < 40 || r.width < 40); })
        .slice(0, 20).map(e => { const r = e.getBoundingClientRect(); return (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); });
      const textoPequeno = [...document.querySelectorAll('p,span,a,li,small')]
        .filter(e => visivel(e) && e.innerText && e.innerText.trim() && parseFloat(getComputedStyle(e).fontSize) < 12)
        .slice(0, 10).map(e => e.innerText.trim().slice(0, 30) + ' ' + getComputedStyle(e).fontSize);
      const header = document.querySelector('header');
      // testa se a página realmente rola para o lado
      window.scrollTo(500, 0);
      const rolaParaOLado = window.scrollX;
      window.scrollTo(0, 0);
      // elementos (mesmo invisíveis/fora da tela) mais largos que a tela
      const largos = [...document.querySelectorAll('body *')]
        .filter(e => e.scrollWidth > vw + 1 || e.getBoundingClientRect().right > vw + 1)
        .filter(e => !e.closest('.marquee-wrapper'))
        .slice(0, 8).map(e => desc(e) + ' w=' + Math.round(e.getBoundingClientRect().width) + ' right=' + Math.round(e.getBoundingClientRect().right));
      return {
        larguraTela: vw,
        larguraPagina: document.documentElement.scrollWidth,
        rolaParaOLado, largos,
        viewportLayout: window.innerWidth,
        maisLargos: [...document.querySelectorAll('body *')]
          .filter(e => !e.closest('.marquee-wrapper,.catalog-tabs'))
          .map(e => [e, e.getBoundingClientRect()])
          .sort((a, b) => b[1].right - a[1].right).slice(0, 6)
          .map(([e, r]) => desc(e) + ' right=' + Math.round(r.right) + ' pos=' + getComputedStyle(e).position + ' transform=' + getComputedStyle(e).transform + ' display=' + getComputedStyle(e).display),
        alturaPagina: document.body.scrollHeight,
        alturaHeader: header ? Math.round(header.getBoundingClientRect().height) : null,
        vazando, toquePequeno, textoPequeno,
        imagensSemAlt: [...document.images].filter(i => !i.alt).length,
      };
    });
    console.log(`\n### ${name}`, JSON.stringify(info, null, 1), errs.length ? errs : '');
    await page.screenshot({ path: `${outDir}/${prefix}-${name}-topo.png` });
    await page.screenshot({ path: `${outDir}/${prefix}-${name}-completo.png`, fullPage: true });
    // 4º argumento "secoes": uma imagem por tela, rolando a página do topo ao rodapé
    if (process.argv[5] === 'secoes') {
      await page.evaluate(() => {
        try { localStorage.setItem('restaura_cookies_accepted', 'true'); } catch (e) {}
        document.getElementById('cookieBanner')?.classList.remove('active');
        document.getElementById('toastContainer')?.replaceChildren();
      });
      const vh = page.viewportSize().height;
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let i = 0, y = 0; y < total; i++, y += vh) {
        await page.evaluate(top => window.scrollTo(0, top), y);
        await page.waitForTimeout(400);
        await page.screenshot({ path: `${outDir}/${prefix}-${name}-tela-${String(i + 1).padStart(2, '0')}.png` });
      }
    }
    await ctx.close();
  }
  await browser.close();
})();
