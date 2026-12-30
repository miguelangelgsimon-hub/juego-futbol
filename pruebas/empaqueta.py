# python3 pruebas/empaqueta.py : crea juego_marcos.zip con lo necesario para jugar (sin pruebas ni modelos de origen)
import re, zipfile, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
fs = [f for f in re.findall(r"'([^']+\.\w+)'", re.search(r"FICHEROS = \[(.*?)\]", (R / 'sw.js').read_text(), re.S)[1])] + ['sw.js', 'robots.txt']
falta = [f for f in fs if not (R / f).is_file()]
if falta: raise SystemExit(f'faltan ficheros: {falta}')
usa = re.findall(r'(?:src|href)="([^"]+)"', (R / 'index.html').read_text())
if set(usa) - set(fs): raise SystemExit(f'index.html usa ficheros que no estan en sw.js: {set(usa) - set(fs)}')
with zipfile.ZipFile(R / 'juego_marcos.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in fs: z.write(R / f, f)
print(len(fs), 'ficheros', round((R / 'juego_marcos.zip').stat().st_size / 1e6, 2), 'MB')
