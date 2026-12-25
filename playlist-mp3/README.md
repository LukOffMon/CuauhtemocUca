# Spotify a ZipMP3

Página sencilla: pegas el enlace de una playlist (de Spotify o de YouTube) y te devuelve un `.zip` con todas las canciones en MP3 a 320 kbps (con título, artista y portada).

### Cómo viene el ZIP

```
VitC.zip
├── VitC.txt          ← la lista: las canciones de cada carpeta y, al final, las que no se pudieron bajar
├── VitC 001-100/     ← 001 - Artista - Título.mp3 … 100 - …
├── VitC 101-200/
├── VitC 201-300/
└── VitC 301-359/     ← la última carpeta trae las que sobran
```

- Siempre en carpetas de 100, en el orden de la playlist (o de los enlaces, si pegaste varios).
- Solo se numeran las canciones que sí se bajaron, así no quedan huecos y cada carpeta trae exactamente 100.
- El ZIP, las carpetas y la lista se llaman como escribas en **Nombre del ZIP**; si lo dejas vacío, como la primera playlist.

Acepta enlaces de YouTube y de Spotify (playlist, álbum o canción). Spotify no deja descargar su audio, así que el programa lee la lista de canciones de Spotify y baja cada una desde YouTube, eligiendo el resultado con la duración más parecida. Casi siempre es la versión correcta, pero de vez en cuando puede salir otra (en vivo, remix…). La playlist de Spotify tiene que ser pública. Sin claves, Spotify solo deja leer las primeras 100 canciones de cada lista.

### Listas de más de 100 canciones (Spotify)

Para bajar la lista completa, crea tus propias claves gratuitas de la API de Spotify:

Abre el convertidor: en la página aparece el recuadro **Conectar Spotify** con estos pasos.

1. Entra a https://developer.spotify.com/dashboard con tu cuenta de Spotify y pulsa **Create app**.
2. Ponle cualquier nombre y descripción, en *Redirect URI* escribe `http://127.0.0.1:8000`, marca **Web API** y guarda.
3. En **Settings** copia el *Client ID* y el *Client Secret*, pégalos en la página y pulsa **Guardar y continuar** (se guardan en `spotify.json`).
4. Pulsa **Iniciar sesión con Spotify** y acepta. Solo hace falta una vez.

Spotify solo deja leer por la API las playlists **tuyas** o en las que colaboras. Si la lista es de otra persona, cópiala: en la app de Spotify ábrela, selecciona todas las canciones (Ctrl+A), clic derecho → **Agregar a playlist** → **Nueva playlist**, y usa el enlace de tu copia.

Ojo: Spotify solo deja usar su API si la cuenta que creó la app en developer.spotify.com tiene **Spotify Premium** activo. Sin Premium, el programa lee solo las primeras 100 canciones y lo avisa.

**Sin Premium:** parte la playlist en listas de 100 o menos (en la app de Spotify selecciona un bloque de canciones, clic derecho → **Agregar a playlist** → **Nueva playlist**) y pega todos los enlaces en la página, uno por línea y en orden. Todo sale en un solo ZIP.

### Lista de canciones (sin Spotify)

Si no tienes un enlace (o Spotify no deja leer la playlist), pega las canciones en el mismo cuadro, una por línea, con el formato `Artista – Título` (también vale `Artista - Título`; se ignoran la numeración tipo `12.` y las líneas que empiezan con `#`). Cada canción se busca directo en YouTube. Se pueden mezclar con enlaces: todo sale en un solo ZIP, en el orden en que lo pegaste. Como no hay duración de Spotify para comparar, se usa el primer resultado de YouTube, así que con artistas muy pequeños conviene revisar el resultado.

`spotify.json` y `spotify_token.json` (la sesión guardada) son privados: no los compartas ni los subas a GitHub (ya están en `.gitignore`). Para cerrar la sesión, pulsa **Cerrar sesión** en la página.

## Cómo usarla

**En Windows, lo más fácil:** en la carpeta principal del repo hay dos archivos.

1. `Instalar-Playlist-MP3.bat`: doble clic una sola vez. Instala Python, ffmpeg, Node.js y las librerías con winget. Vuelve a ejecutarlo si YouTube empieza a fallar, porque también actualiza yt-dlp. No lo ejecutes mientras haya una descarga en curso.
2. `Abrir-Playlist-MP3.bat`: doble clic cada vez que quieras usar el convertidor. Si ya está abierto, solo abre el navegador.

**A mano (cualquier sistema):**

Necesitas Python 3.10 o más reciente, [ffmpeg](https://ffmpeg.org/download.html) y Node.js o [Deno](https://deno.com).

```bash
cd playlist-mp3
pip install -r requirements.txt
python3 server.py
```

Abre http://127.0.0.1:8000, pega el enlace y pulsa **Convertir**.

En Windows usa `python server.py` (no `python3`, que abre la Microsoft Store), o simplemente haz doble clic en `iniciar.bat`.
Deja esa ventana abierta mientras usas la página: si la cierras, el convertidor deja de funcionar.

Tiene que correr en tu propia computadora, no en GitHub Pages, porque la conversión la hace el servidor (yt-dlp + ffmpeg).
Si YouTube empieza a fallar, actualiza: `pip install -U "yt-dlp[default]"`.

Úsala solo con contenido propio o que tengas derecho a descargar.

## Motor de Liquid (copiar playlists al dispositivo)

Este mismo servidor también es el **motor** de la pestaña *Copiar* de Liquid. Liquid le pide una playlist de YouTube o de Spotify. El motor busca los datos de cada canción en Deezer (álbum, género, año, número de pista, ISRC, portada de 1000 px), baja el audio de YouTube con yt-dlp, escribe todo dentro del archivo y se lo pasa a Liquid canción a canción. Si se lo pides, también lo empaqueta en ZIPs de hasta 100 canciones con un `liquid.json` que Liquid reconoce solo. El código está en `liquid_motor.py` y la API, en `/api/liquid/*`.

### En tu laptop o PC con Windows (gratis, sin tarjeta)

Abre PowerShell en la laptop que hará de motor y pega:

```powershell
irm https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/main/playlist-mp3/windows/instalar.ps1 | iex
```

El comando instala con winget lo que falte (Python, ffmpeg, Deno y Tailscale), baja el motor, crea dos claves y deja en el escritorio el acceso directo **Motor de Liquid**. Si quieres, también arranca solo al encender la laptop. Al abrirlo, el motor se publica con **Tailscale Funnel** en `https://<laptop>.<tu-red>.ts.net`: una dirección https gratis, sin abrir puertos. En pantalla sale la dirección para Liquid → Copiar → Motor. No hace falta clave: el motor de Windows se abre en modo abierto (`MOTOR_ABIERTO=1`).

- Mientras esa ventana esté abierta, el motor funciona y la laptop no se duerme. Si cierras la tapa, Windows puede suspenderla igual: en *Opciones de energía*, elige que al cerrar la tapa conectada no haga nada.
- Una conexión de casa la bloquea YouTube mucho menos que un servidor.
- El motor solo escucha en la propia laptop (127.0.0.1). Desde internet entra únicamente por Tailscale.
- Para actualizar, vuelve a pegar el mismo comando. Respeta tus claves y tus copias, que están en `%LOCALAPPDATA%\LiquidMotor`.

### Gratis en Oracle Cloud

Guía paso a paso en [`oracle/README.md`](oracle/README.md). Un solo comando (`oracle/instalar.sh`) instala Docker, genera las claves, saca el https gratis sin dominio (`<ip>.sslip.io`, con Caddy) y deja el motor funcionando.

### Ponerlo en un servidor a mano (Docker + Cloudflare Tunnel)

Sirve cualquier máquina Linux con Docker: Oracle Cloud Always Free (gratis), un VPS de ~4–6 €/mes o un ordenador de casa que esté encendido. No hace falta abrir puertos ni pelearse con certificados.

1. En Cloudflare: Zero Trust → Networks → Tunnels → *Create a tunnel* (tipo Cloudflared, Docker). Copia el token y añade un *Public hostname* que apunte a `http://motor:8000`.
2. En el servidor:
   ```bash
   git clone https://github.com/LukOffMon/CuauhtemocUca && cd CuauhtemocUca/playlist-mp3
   cp .env.example .env
   python3 -c "import secrets; print(secrets.token_urlsafe(24))"   # una clave por persona
   nano .env        # MOTOR_CLAVES, COMPOSE_PROFILES=tunel, CLOUDFLARE_TUNNEL_TOKEN, MOTOR_DOMINIO, MOTOR_URL_PUBLICA
   docker compose up -d
   ```
3. En Liquid: Copiar → Motor. Pon la dirección `https://…` del túnel y tu clave, y pulsa *Guardar y probar*.

Al arrancar, el contenedor actualiza yt-dlp, porque YouTube cambia a menudo. Para actualizar el resto: `git pull && docker compose up -d --build`.

### Spotify

Sin claves, cada lista de Spotify trae solo las primeras 100 canciones. Para listas más largas, crea una app en developer.spotify.com con la Redirect URI igual a `MOTOR_URL_PUBLICA` (la dirección del motor, sin barra final). Pon `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET` en `.env` y abre una vez `https://<tu-motor>/api/spotify/login?clave=<tu clave>` para iniciar sesión.

### Si YouTube bloquea al servidor

A veces YouTube responde «Sign in to confirm you're not a bot» a las IP de servidores. El contenedor `pot` ya genera los *PO tokens*, que lo evitan casi siempre. Si aun así pasa, exporta las cookies de una **cuenta secundaria** (formato Netscape), guárdalas en `datos/cookies.txt` y descomenta `YTDLP_COOKIES` en `.env`. Liquid mostrará el aviso en la tarjeta de la copia.

### Seguridad y límites

- Sin `MOTOR_CLAVES`, el motor solo responde a esta misma máquina (127.0.0.1). Una petición que llega por un proxy o un túnel no cuenta como local.
- Con claves, la página clásica de ZipMP3 y su API quedan solo para la propia máquina. Desde fuera solo responde `/api/liquid/*`, con `Authorization: Bearer <clave>`.
- Con `MOTOR_ABIERTO=1` cualquiera puede copiar sin clave. Cada dispositivo manda una contraseña al azar que solo sirve para separar sus copias de las de los demás. Quien entra así comparte un cupo de 6 copias a la vez (`MOTOR_MAX_LIBRES`); las de quien tiene clave no cuentan. La página clásica sigue cerrada desde fuera. En Windows viene activado: para volver a pedir clave, crea la variable de entorno `MOTOR_ABIERTO` con el valor `0`.
- Las descargas de cada copia llevan además un token propio (`?t=`). Así el gestor de descargas del navegador puede bajar los ZIP.
- CORS solo para `MOTOR_ORIGENES` (por defecto `https://lukoffmon.github.io`) y localhost.
- Cada copia se borra a las 72 h (`MOTOR_HORAS`). Hay como mucho 2 copias a la vez por clave y 2000 canciones por copia. Las copias usan 20 GB como máximo, y el motor deja siempre 2 GB libres en el disco. Todo se cambia en `.env`.
- Los trabajos se guardan en `datos/trabajos/`. Si el motor se reinicia, sigue con los que no habían terminado.

### API

| Método y ruta | Qué hace |
|---|---|
| `GET /api/liquid/salud` | Versión, yt-dlp, si hace falta clave (`abierto`), si la que mandas es buena, si hay espacio |
| `POST /api/liquid/trabajos` `{texto, nombre, formato}` | Crea una copia (`m4a`, `opus`, `mp3`, `flac`) → `{id}` |
| `GET /api/liquid/trabajos` | Tus copias |
| `GET /api/liquid/trabajos/<id>?desde=<seq>` | Estado y canciones nuevas desde `seq` |
| `GET /api/liquid/trabajos/<id>/cancion/<n>` | El audio de una canción (con Range) |
| `GET /api/liquid/trabajos/<id>/parte/<n>` | El ZIP n |
| `GET /api/liquid/trabajos/<id>/portada/<n>` | La portada |
| `POST /api/liquid/trabajos/<id>/reintentar` | Vuelve a intentar las que fallaron |
| `DELETE /api/liquid/trabajos/<id>` | Borra la copia (solo quien la creó) |

### Pruebas

```bash
python -m unittest discover -s tests
```

Estas pruebas no usan la red: yt-dlp, Deezer y las descargas son falsos, y el audio lo genera ffmpeg. Necesitan ffmpeg instalado.
