// Renderiza v2/fondos/*.html a JPG 1920x1080
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, 'fondos');
  const only = process.argv.slice(2);
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && (!only.length || only.includes(f.replace('.html', ''))));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const f of files) {
    await p.goto('file://' + path.join(dir, f));
    await p.waitForLoadState('networkidle');
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(dir, f.replace('.html', '.jpg')), type: 'jpeg', quality: 88 });
  }
  await b.close();
  console.log('rendered', files.length);
})();
