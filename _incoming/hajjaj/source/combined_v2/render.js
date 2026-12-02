const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [svgFile, out] = process.argv.slice(2);
  const svg = fs.readFileSync(svgFile, 'utf8');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=block" rel="stylesheet">
<style>html,body{margin:0;padding:0;background:#fff}svg{display:block}</style></head><body>${svg}</body></html>`;
  const b = await chromium.launch();
  const p = await b.newPage({viewport:{width:2440,height:1660}, deviceScaleFactor:2});
  await p.setContent(html, {waitUntil:'networkidle'});
  await p.evaluate(async () => { await document.fonts.load('700 20px Amiri'); await document.fonts.load('20px Amiri'); await document.fonts.ready; });
  console.log('Amiri loaded:', await p.evaluate(() => document.fonts.check('20px Amiri')));
  await p.locator('svg').screenshot({path: out});
  await b.close();
})();
