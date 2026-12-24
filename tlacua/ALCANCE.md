# Tlacua: maqueta y alcance

**Qué es.** Un bloc de notas para tomar apuntes en clase. Sin cuenta y sin servidor: todo se guarda en el navegador y funciona sin internet.

**Nombre.** De *tlacuache* (náhuatl *tlacuatzin*), el marsupial mexicano que carga a sus crías consigo y come de todo. La app hace lo mismo: lleva tus apuntes contigo y abre casi cualquier archivo. Los documentos propios terminan en `.tlacua`.

## Para quién

| Quién | Qué necesita | Con qué se le responde |
|---|---|---|
| Estudiante con celular | Apuntar rápido, sin datos | Versión móvil, instalable, botón de nota nueva al pulgar |
| Estudiante con laptop | Escribir largo y ordenar | Versión PC, tres columnas, atajos, menú `/` |
| Quien recibe un apunte | Abrirlo sin registrarse | Enlace que lleva la nota adentro |
| Quien viene de Docs, Word u Obsidian | Traer lo que ya tiene | Importa `.docx`, `.odt`, `.rtf`, `.md`, `.html`, `.enex`, `.zip` |

## En qué supera a Google Docs para apuntes, y en qué no

Gana en: empezar sin cuenta, abrir sin conexión, grabar la clase ligada a cada renglón, tapar lo resaltado, tarjetas de repaso automáticas y privacidad.
No compite en: edición de varias personas a la vez ni sincronización automática entre dispositivos. Las dos necesitan un servidor. El sitio lo dice tal cual.

## Recorrido

```
Sitio ──► ¿Celular o computadora? ──► movil/ ──► guía para instalar ──► app
  │ (se escribe en la hoja de la portada)   pc/ ──► guía para instalar ──► app
  └── lo escrito llega como primera nota (mismo navegador)
```

## Maqueta

```
PC                                          MÓVIL
┌────────┬──────────┬────────────────────┐  ┌───────────────┐  ┌───────────────┐
│ Tlacua │ Buscar   │ N  C  S  Lista  +  │  │ tlacua     ⚙  │  │ ‹        ⋯  ➤ │
│ Nueva  │ ──────── │ ┌────────────────┐ │  │ Buscar        │  │ Título        │
│        │ Mitosis  │ │ Título         │ │  │ ▉ ▉ ▉ libretas│  │ renglón  0:42 │
│ ▉ Bio  │ hoy      │ │ renglón   0:42 │ │  │ Mitosis   hoy │  │ renglón  1:10 │
│ ▉ Hist │ Derivadas│ │ renglón   1:10 │ │  │ Derivadas ayer│  │               │
│ Repaso │ ayer     │ └────────────────┘ │  │ Notas (+) Rep.│  │ N C ▣ ≡ ● +   │
└────────┴──────────┴────────────────────┘  └───────────────┘  └───────────────┘
```

## Identidad

- **Símbolo**: una hoja rayada con orejas, ojos y nariz de tlacuache.
- **Colores**: rosa goma `#F7A3B5`, azul bolígrafo `#1F45C4`, tinta `#2C2536`, cuadrícula `#CFDDEE`, pelaje `#8D8797`, hoja `#FFFFFF`.
- **Letra**: Sofia Sans para leer y Sofia Sans Condensed para títulos (licencia OFL, guardadas en el sitio).
- **Voz**: de tú, frases cortas, dice lo que pasa. No promete lo que no hace.

## Llegar a muchos

1. **Cada nota enviada es una invitación**: el enlace abre la nota en Tlacua, sin registro.
2. **Entrar desde TikTok o Instagram**: esos navegadores no instalan apps; Tlacua lo detecta y explica cómo abrirla en Safari o Chrome.
3. **Celulares modestos y datos limitados**: menos de 500 KB en total, sin anuncios ni rastreadores.
4. **Compartir por salón**: el código QR del sitio abre la versión móvil desde el proyector o la laptop.

## Formato `.tlacua`

Texto JSON en UTF-8, para que se pueda leer aunque Tlacua desaparezca:

```json
{"formato":"tlacua","version":1,"creado":"2026-12-23T10:00:00Z",
 "notas":[{"id":"…","titulo":"Mitosis","html":"<p>…</p>","libreta":"Biología","papel":"cuadro","audios":[]}],
 "libretas":[{"nombre":"Biología","color":"verde"}],
 "medios":{"id":{"tipo":"image/webp","datos":"base64"}}}
```

Con contraseña, `notas`, `libretas` y `medios` viajan en `cifrado` (AES-GCM de 256 bits, clave PBKDF2-SHA-256).
