// Genera los iconos PNG a partir del dibujo del juego
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
(async () => { const b = await chromium.launch(), p = await b.newPage(); for (const f of ['datos', 'logica', 'dibujo']) await p.addScriptTag({ path: `${R}/js/${f}.js` });
  for (const n of [180, 192, 512]) { const u = await p.evaluate(n => { const c = document.createElement('canvas'); c.width = c.height = n; Dibujo.icono(c); return c.toDataURL(); }, n); fs.writeFileSync(`${R}/icono-${n}.png`, Buffer.from(u.split(',')[1], 'base64')); } await b.close(); })();
