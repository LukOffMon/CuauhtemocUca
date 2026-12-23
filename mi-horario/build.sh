#!/usr/bin/env bash
# Regenera estilos.css, inter.woff2 e íconos. Solo hace falta si usas clases de Tailwind o íconos nuevos.
# Necesita node y python3 con fonttools y brotli (pip install fonttools brotli).
set -euo pipefail
cd "$(dirname "$0")/.."; ROOT="$PWD"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
(cd "$T" && npm init -y >/dev/null && npm i --silent tailwindcss@3.4.16 @fortawesome/fontawesome-free@6.4.0 @fontsource-variable/inter@5 qrcodejs@1.0.0)
cat > "$T/tw.config.js" <<J
module.exports = { darkMode: 'class', content: ['$ROOT/Mi Horario Escolar.html', '$ROOT/mi-horario/extras.js'], theme: { extend: { fontFamily: { sans: ['Inter', 'sans-serif'] } } } };
J
echo '@tailwind base;@tailwind components;@tailwind utilities;' > "$T/in.css"
(cd "$T" && npx tailwindcss -c tw.config.js -i in.css -o tw.css --minify 2>/dev/null)
cp "$T/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2" mi-horario/inter.woff2
cp "$T/node_modules/qrcodejs/qrcode.min.js" mi-horario/qrcode.min.js
python3 - "$T" <<'P'
import re, subprocess, sys
T = sys.argv[1]; fa = T + '/node_modules/@fortawesome/fontawesome-free/'
src = open('Mi Horario Escolar.html', encoding='utf-8').read() + open('mi-horario/extras.js', encoding='utf-8').read()
used = set(re.findall(r'\bfa-([a-z0-9-]+)', src)) - {'solid', 'regular', 'brands', 'shake'}
css = open(fa + 'css/all.css', encoding='utf-8').read(); codes = {}
for sel, code in re.findall(r'((?:\.fa-[a-z0-9-]+::?before,?\s*)+)\{\s*content:\s*"\\([0-9a-f]+)"', css):
    for n in re.findall(r'\.fa-([a-z0-9-]+)::?before', sel): codes[n] = code
miss = {u for u in used if u not in codes and u}
if miss: sys.exit(f'Íconos que no existen: {sorted(miss)}')
u = ','.join(sorted({'U+' + codes[n] for n in used}))
out = ["@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url(inter.woff2) format('woff2')}"]
for f, fam, w in (('solid-900', 'solid', 900), ('regular-400', 'regular', 400), ('brands-400', 'brands', 400)):
    subprocess.run(['pyftsubset', f'{fa}webfonts/fa-{f}.ttf', '--unicodes=' + u, '--flavor=woff2', f'--output-file=mi-horario/iconos-{fam}.woff2'], check=True)
    out.append(f"@font-face{{font-family:MH-{fam};font-weight:{w};font-display:block;src:url(iconos-{fam}.woff2) format('woff2')}}.fa-{fam}{{font-family:MH-{fam};font-weight:{w}}}")
out.append('.fa-solid,.fa-regular,.fa-brands{-webkit-font-smoothing:antialiased;display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}')
out.append('@keyframes fa-shake{0%,24%,to{transform:rotate(0)}4%,12%{transform:rotate(-15deg)}8%,16%{transform:rotate(15deg)}20%{transform:rotate(-9deg)}}.fa-shake{animation:fa-shake 1.5s linear infinite}')
out.append(''.join(f'.fa-{n}::before{{content:"\\{codes[n]}"}}' for n in sorted(used)))
open('mi-horario/estilos.css', 'w', encoding='utf-8').write('/* Generado por build.sh. Tailwind 3.4.16 (MIT), Font Awesome Free 6.4 (íconos CC BY 4.0, letra OFL), Inter (OFL), qrcodejs (MIT) */\n' + '\n'.join(out) + '\n' + open(T + '/tw.css', encoding='utf-8').read())
P
ls -l mi-horario
