// Uso: node entregas/webinar-doc2sign-nom151/render.js <ruta-absoluta-html> <salida.png> <escala>
const { chromium } = require('playwright');
(async () => {
  const [,, html, out, scale] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1800 }, deviceScaleFactor: +scale });
  await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out }); await b.close();
})();
