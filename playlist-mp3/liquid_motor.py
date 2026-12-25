"""Motor de Liquid: copia una playlist (YouTube, Spotify o una lista «Artista – Título») como paquete de Liquid.

Liquid (la app) pide la copia, va recibiendo cada canción en cuanto está lista y la guarda en «Tus archivos».
También se puede bajar el paquete en ZIPs de hasta 100 canciones / PARTE_MB; cada ZIP lleva un «liquid.json»
que Liquid reconoce solo al abrirlo.

- Cada canción sale con sus datos dentro del propio archivo (título, artista, álbum, género, año, número,
  ISRC y portada): los de Spotify o, si no hay, los de Deezer (gratis y sin clave) o los del video.
- Formatos: m4a (por defecto: el audio original de YouTube sin recodificar, suena en todos los teléfonos),
  opus (el original de mejor calidad; no en iPhones antiguos), mp3 (320 kbps, el más compatible) y flac
  (sin pérdidas a partir del audio de YouTube: no suena mejor que m4a y ocupa unas 5 veces más).
- Los trabajos se guardan en disco (MOTOR_DATOS): si el servidor se reinicia, siguen donde iban.
- Todo /api/liquid/* pide «Authorization: Bearer <clave>» (MOTOR_CLAVES). Sin claves configuradas solo se
  atiende a este mismo equipo (127.0.0.1), nunca a quien llegue por un proxy o túnel.
- MOTOR_ABIERTO=1 deja copiar sin clave: Liquid manda una contraseña al azar propia de cada dispositivo, que
  solo separa sus copias de las de los demás.

Se conecta desde server.py: liquid_motor.iniciar(server) y, en cada petición, liquid_motor.atender(handler).
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import subprocess
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import uuid
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import yt_dlp

VERSION = "1.2.0"
PREFIJO = "/api/liquid"
LIBRE = "libre:"  # dueño de una copia pedida sin clave (motor abierto)
FORMATO_PAQUETE = "liquid-paquete"
VERSION_PAQUETE = 1

FORMATOS = {
    # «codec» es lo que pide FFmpegExtractAudio; si el original ya es ese códec, solo cambia de contenedor (rápido, sin perder nada)
    "m4a": {"formato": "bestaudio[ext=m4a]/bestaudio/best", "codec": "m4a", "calidad": "256", "ext": "m4a", "mime": "audio/mp4"},
    "opus": {"formato": "bestaudio[acodec=opus]/bestaudio/best", "codec": "opus", "calidad": "160", "ext": "opus", "mime": "audio/ogg"},
    "mp3": {"formato": "bestaudio/best", "codec": "mp3", "calidad": "320", "ext": "mp3", "mime": "audio/mpeg"},
    "flac": {"formato": "bestaudio/best", "codec": "flac", "calidad": None, "ext": "flac", "mime": "audio/flac"},
}

# Estados de un trabajo
EN_MARCHA = ("en_cola", "leyendo", "revisando", "bajando", "reintentando")
TERMINADOS = ("listo", "error", "cancelado")

BOT_RE = re.compile(r"confirm you.?re not a bot|sign in to confirm|429|too many requests|rate.?limit", re.I)
RUIDO_RE = re.compile(r"\b(live|en vivo|cover|karaoke|instrumental|remix|sped ?up|slowed|nightcore|8d|reverb|reaction|tutorial|lesson|"
                      r"letra|lyrics?|bass ?boosted|1 hour|1 hora|loop)\b", re.I)
ADORNOS_RE = re.compile(r"\s*[\(\[【][^\)\]】]*(official|oficial|video|vídeo|lyric|letra|audio|visuali[sz]er|hd|hq|4k|mv|m/v|clip|"
                        r"remaster(ed)?\s*\d*)[^\)\]】]*[\)\]】]", re.I)

CFG = None
SRV = None  # el módulo server.py (Spotify, lectura de enlaces, nombres seguros)
TRABAJOS = {}
TRABAJOS_LOCK = threading.Lock()
SLOTS = threading.Semaphore(6)


# ---------------------------------------------------------------- configuración

def _env_num(nombre, defecto, tipo=int):
    try:
        return tipo(os.environ.get(nombre, defecto))
    except (TypeError, ValueError):
        return defecto


class Config:
    def __init__(self, base):
        self.datos = os.path.abspath(os.environ.get("MOTOR_DATOS") or os.path.join(base, "datos"))
        # Las claves cortas no cuentan: una clave adivinable deja el servidor abierto a cualquiera
        self.claves = [c.strip() for c in os.environ.get("MOTOR_CLAVES", "").split(",") if len(c.strip()) >= 16]
        # Motor abierto: cualquiera que use Liquid puede copiar sin clave. Cada dispositivo manda su propia
        # contraseña al azar, que solo sirve para saber qué copias son suyas
        self.abierto = os.environ.get("MOTOR_ABIERTO", "0").strip().lower() in ("1", "si", "sí", "true")
        # Copias a la vez entre todos los que entran sin clave (las de quien tiene clave no cuentan)
        self.max_libres = max(1, _env_num("MOTOR_MAX_LIBRES", 6))
        origenes = os.environ.get("MOTOR_ORIGENES", "https://lukoffmon.github.io")
        self.origenes = {o.strip().rstrip("/") for o in origenes.split(",") if o.strip()}
        self.horas = _env_num("MOTOR_HORAS", 72)
        self.max_gb = _env_num("MOTOR_MAX_GB", 20, float)
        self.libre_gb = _env_num("MOTOR_LIBRE_GB", 2, float)
        self.parte_mb = _env_num("MOTOR_PARTE_MB", 250)
        self.parte_canciones = _env_num("MOTOR_PARTE_CANCIONES", 100)
        self.max_segundos = _env_num("MOTOR_MAX_SEGUNDOS", 20 * 60)
        self.max_activos = _env_num("MOTOR_MAX_ACTIVOS", 2)
        self.max_canciones = _env_num("MOTOR_MAX_CANCIONES", 2000)
        # 3 descargas a la vez: rápido sin ahogar una laptop (MOTOR_HILOS sube o baja)
        self.hilos = max(1, min(12, _env_num("MOTOR_HILOS", 3)))
        # Tanda por defecto cuando Liquid no pide otra (0 = la lista entera)
        self.tanda = max(0, _env_num("MOTOR_TANDA", 0))
        # Prioridad baja: el equipo sigue respondiendo mientras baja canciones (MOTOR_PRIORIDAD_BAJA=0 la quita)
        self.prioridad_baja = os.environ.get("MOTOR_PRIORIDAD_BAJA", "1") != "0"
        self.vueltas = _env_num("MOTOR_REINTENTOS", 2)
        self.pausa = _env_num("MOTOR_PAUSA", 20)
        self.espera_revision = _env_num("MOTOR_ESPERA_REVISION", 90)
        self.formatos = {f.strip().lower() for f in os.environ.get("MOTOR_FORMATOS", "m4a").split(",") if f.strip()} | {"m4a"}
        cookies = os.environ.get("YTDLP_COOKIES", "")
        self.cookies = cookies if cookies and os.path.isfile(cookies) else None
        self.pot_url = os.environ.get("MOTOR_POT_URL", "").strip() or None
        self.deezer = os.environ.get("MOTOR_DEEZER", "1") != "0"


def iniciar(server_module, base):
    """Prepara el motor: carpeta de datos, trabajos guardados (los que iban a medias siguen) y limpieza."""
    global CFG, SRV, SLOTS
    SRV = server_module
    CFG = Config(base)
    SLOTS = threading.Semaphore(CFG.hilos)
    if CFG.prioridad_baja:
        bajar_prioridad()
    os.makedirs(os.path.join(CFG.datos, "trabajos"), exist_ok=True)
    for nombre in sorted(os.listdir(os.path.join(CFG.datos, "trabajos"))):
        t = Trabajo.cargar(nombre)
        if not t:
            continue
        TRABAJOS[t.id] = t
        if t.estado in EN_MARCHA:  # el servidor se apagó a medias: sigue donde iba
            t.estado = "en_cola"
            t.guardar()
            t.lanzar()
    threading.Thread(target=_limpieza, daemon=True).start()
    return CFG


# ---------------------------------------------------------------- utilidades

def bajar_prioridad():
    """Pone el motor (y los yt-dlp/ffmpeg que lanza, que la heredan) por debajo de lo que usa la persona."""
    try:
        if os.name == "nt":
            import ctypes
            from ctypes import wintypes
            BELOW_NORMAL = 0x00004000
            # Con tipos: sin ellos, en 64 bits el handle -1 llega truncado y la llamada falla (error 6) en silencio
            k32 = ctypes.WinDLL("kernel32")
            k32.GetCurrentProcess.restype = wintypes.HANDLE
            k32.SetPriorityClass.argtypes = (wintypes.HANDLE, wintypes.DWORD)
            k32.SetPriorityClass(k32.GetCurrentProcess(), BELOW_NORMAL)
        else:
            os.nice(10)
    except Exception:  # noqa: BLE001  si el sistema no deja, sigue igual
        pass


def ahora():
    return time.time()


def iso(ts):
    return datetime.fromtimestamp(ts, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def normal(texto):
    """Para comparar nombres: sin acentos, minúsculas, sin «feat.», paréntesis ni signos."""
    t = unicodedata.normalize("NFKD", str(texto or "")).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"['`´]", "", t)  # «Don't» y «Dont» son lo mismo
    t = re.sub(r"[\(\[][^\)\]]*[\)\]]", " ", t)
    t = re.sub(r"\b(feat|ft|featuring|con|with)\b.*$", " ", t)
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def parecido(a, b):
    """0..1: cuántas palabras comparten (Jaccard)."""
    x, y = set(normal(a).split()), set(normal(b).split())
    if not x or not y:
        return 0.0
    return len(x & y) / len(x | y)


def primer_artista(artista):
    return re.split(r"\s*(?:,|&| y | x | and | feat\.? | ft\.? )\s*", artista or "", maxsplit=1, flags=re.I)[0].strip()


def http_json(url, timeout=15, intentos=2):
    for intento in range(intentos):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Liquid-Motor/" + VERSION, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=timeout, context=SRV.SSL_CTX) as r:
                return json.load(r)
        except (urllib.error.URLError, TimeoutError, ValueError, OSError):
            if intento + 1 == intentos:
                return None
            time.sleep(1.5)
    return None


def http_bytes(url, timeout=15, maximo=6 * 2 ** 20):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=timeout, context=SRV.SSL_CTX) as r:
            datos = r.read(maximo + 1)
        return datos if 0 < len(datos) <= maximo else None
    except (urllib.error.URLError, TimeoutError, OSError):
        return None


class Freno:
    """Como mucho n peticiones por segundo a un mismo servicio (Deezer deja 50 cada 5 s)."""

    def __init__(self, por_segundo):
        self.paso = 1.0 / por_segundo
        self.siguiente = 0.0
        self.lock = threading.Lock()

    def esperar(self):
        with self.lock:
            t = max(ahora(), self.siguiente)
            self.siguiente = t + self.paso
        time.sleep(max(0.0, t - ahora()))


DEEZER_FRENO = Freno(8)
DEEZER_ALBUMES = {}
DEEZER_LOCK = threading.Lock()


# ---------------------------------------------------------------- datos de cada canción

def partir_titulo_youtube(titulo, canal):
    """«Artista - Canción (Official Video)» → ("Artista", "Canción"); si el título no trae artista, el del canal."""
    t = ADORNOS_RE.sub("", titulo or "").strip()
    t = re.sub(r"\s+", " ", t)
    canal_limpio = re.sub(r"\s*-\s*topic$|vevo$|\s+official$|\s+oficial$", "", canal or "", flags=re.I).strip()
    partes = re.split(r"\s+[-–—]\s+", t, maxsplit=1)
    if len(partes) == 2 and partes[0].strip() and partes[1].strip():
        return partes[0].strip(), partes[1].strip().strip('"“”')
    return canal_limpio, t.strip('"“”')


def deezer_datos(artista, titulo, segundos, isrc=None):
    """Álbum, género, año, número, portada (1000 px) e ISRC desde la API pública de Deezer. {} si no hay nada fiable."""
    if not CFG.deezer:
        return {}
    pista = None
    if isrc:
        DEEZER_FRENO.esperar()
        r = http_json("https://api.deezer.com/track/isrc:" + urllib.parse.quote(isrc))
        if r and not r.get("error") and r.get("id"):
            pista = r
    if not pista and titulo:
        q = f'artist:"{primer_artista(artista)}" track:"{titulo}"' if artista else titulo
        DEEZER_FRENO.esperar()
        r = http_json("https://api.deezer.com/search?limit=8&q=" + urllib.parse.quote(q)) or {}
        candidatos = r.get("data") or []
        if not candidatos and artista:  # sin comillas encuentra más (títulos con signos raros)
            DEEZER_FRENO.esperar()
            r = http_json("https://api.deezer.com/search?limit=8&q=" + urllib.parse.quote(f"{primer_artista(artista)} {titulo}")) or {}
            candidatos = r.get("data") or []
        mejor, nota = None, 0.0
        for c in candidatos:
            n = parecido(c.get("title"), titulo) * 2 + parecido((c.get("artist") or {}).get("name"), artista)
            if segundos and c.get("duration"):
                dif = abs(c["duration"] - segundos)
                n += 1 if dif <= 3 else 0.5 if dif <= 10 else -1 if dif > 30 else 0
            if n > nota:
                mejor, nota = c, n
        if not mejor or nota < 1.6:  # mejor sin datos que con los de otra canción
            return {}
        pista = mejor
    album = pista.get("album") or {}
    datos = {
        "dz_titulo": pista.get("title"),
        "dz_artista": (pista.get("artist") or {}).get("name"),
        "album": album.get("title"),
        "portada_url": album.get("cover_xl") or album.get("cover_big"),
        "isrc": pista.get("isrc") or isrc,
        "pista": pista.get("track_position"),
        "disco": pista.get("disk_number"),
    }
    if album.get("id"):
        with DEEZER_LOCK:
            info = DEEZER_ALBUMES.get(album["id"])
        if info is None:
            DEEZER_FRENO.esperar()
            info = http_json(f"https://api.deezer.com/album/{album['id']}") or {}
            if info.get("error"):
                info = {}
            with DEEZER_LOCK:
                DEEZER_ALBUMES[album["id"]] = info
        generos = [g.get("name") for g in ((info.get("genres") or {}).get("data") or []) if g.get("name")]
        datos["genero"] = generos[0] if generos else None
        fecha = info.get("release_date") or pista.get("release_date") or ""
        datos["anio"] = fecha[:4] if re.match(r"^\d{4}", fecha) else None
        datos["artista_album"] = (info.get("artist") or {}).get("name")
    if not datos.get("pista") and pista.get("id"):
        DEEZER_FRENO.esperar()
        detalle = http_json(f"https://api.deezer.com/track/{pista['id']}") or {}
        datos["pista"] = detalle.get("track_position")
        datos["disco"] = detalle.get("disk_number")
        datos["isrc"] = datos.get("isrc") or detalle.get("isrc")
    return {k: v for k, v in datos.items() if v not in (None, "")}


def buscar_youtube(artista, titulo, segundos, log):
    """El mejor video para la canción: duración parecida, canal del artista o «- Topic», sin versiones raras."""
    opts = {"extract_flat": True, "quiet": True, "ignoreerrors": True, "socket_timeout": 30, "extractor_retries": 3,
            "logger": log}
    consulta = f"{artista} - {titulo}" if artista else titulo
    with yt_dlp.YoutubeDL(opts) as ydl:
        res = ydl.extract_info(f"ytsearch8:{consulta}", download=False) or {}
    pedido = normal(f"{artista} {titulo}")
    mejor, nota = None, -99.0
    for e in [e for e in res.get("entries") or [] if e and e.get("id")]:
        dur = e.get("duration") or 0
        canal = e.get("channel") or e.get("uploader") or ""
        n = parecido(e.get("title"), titulo) * 3 + parecido(canal, artista)
        if canal.lower().endswith("- topic") and n > 0.5:
            n += 1.5  # el audio oficial que sube YouTube Music
        if re.search(r"official audio|audio oficial", e.get("title") or "", re.I):
            n += 0.8
        for palabra in RUIDO_RE.findall(e.get("title") or ""):
            if normal(palabra) not in pedido:
                n -= 2
        if segundos and dur:
            dif = abs(dur - segundos)
            n += 2 if dif <= 3 else 1 if dif <= 10 else -0.5 if dif <= 25 else -3
        if dur and dur > CFG.max_segundos:
            continue
        if n > nota:
            mejor, nota = e, n
    # Si nada se parece (un título mal escrito o que no existe), mejor que falte a que entre otra canción
    if not mejor or nota < 1.0:
        return None
    return {"id": mejor["id"], "segundos": mejor.get("duration") or 0, "titulo": mejor.get("title") or "",
            "canal": mejor.get("channel") or mejor.get("uploader") or ""}


def portada_cuadrada(datos, destino):
    """Recorta al centro una miniatura 16:9 de YouTube y la deja en JPG cuadrado de 720 px."""
    origen = destino + ".orig"
    with open(origen, "wb") as f:
        f.write(datos)
    try:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", origen, "-vf",
                        "crop='min(iw,ih)':'min(iw,ih)',scale=720:720", "-q:v", "3", destino],
                       check=True, timeout=60, stdin=subprocess.DEVNULL)
        with open(destino, "rb") as f:
            return f.read()
    except (subprocess.SubprocessError, OSError):
        return None
    finally:
        for p in (origen, destino):
            try:
                os.remove(p)
            except OSError:
                pass


def etiquetar(ruta, fmt, c, portada):
    """Escribe los datos dentro del archivo, para que cualquier reproductor (y Liquid sin el liquid.json) los vea."""
    from mutagen import File as MFile
    from mutagen.flac import Picture

    pista = str(c.get("pista") or "")
    if fmt == "m4a":
        from mutagen.mp4 import MP4, MP4Cover, MP4FreeForm
        a = MP4(ruta)
        a.tags = a.tags or {}
        pares = {"\xa9nam": c.get("titulo"), "\xa9ART": c.get("artista"), "\xa9alb": c.get("album"),
                 "aART": c.get("artista_album"), "\xa9gen": c.get("genero"), "\xa9day": c.get("anio")}
        for k, v in pares.items():
            if v:
                a.tags[k] = [str(v)]
        if pista.isdigit():
            a.tags["trkn"] = [(int(pista), 0)]
        if portada:
            a.tags["covr"] = [MP4Cover(portada, imageformat=MP4Cover.FORMAT_JPEG)]
        a.tags["----:com.liquid:id"] = [MP4FreeForm(c["id"].encode())]
        if c.get("isrc"):
            a.tags["----:com.apple.iTunes:ISRC"] = [MP4FreeForm(str(c["isrc"]).encode())]
        a.save()
    elif fmt == "mp3":
        from mutagen.id3 import APIC, ID3, TALB, TCON, TDRC, TIT2, TPE1, TPE2, TRCK, TSRC, TXXX, ID3NoHeaderError
        try:
            t = ID3(ruta)
        except ID3NoHeaderError:
            t = ID3()
        t.delall("APIC")
        for clase, v in ((TIT2, c.get("titulo")), (TPE1, c.get("artista")), (TALB, c.get("album")),
                         (TPE2, c.get("artista_album")), (TCON, c.get("genero")), (TDRC, c.get("anio")),
                         (TRCK, pista or None), (TSRC, c.get("isrc"))):
            if v:
                t.add(clase(encoding=3, text=str(v)))
        t.add(TXXX(encoding=3, desc="LIQUID_ID", text=c["id"]))
        if portada:
            t.add(APIC(encoding=3, mime="image/jpeg", type=3, desc="Cover", data=portada))
        t.save(ruta, v2_version=3)  # ID3v2.3: el que leen todos los reproductores
    else:  # flac y opus: comentarios Vorbis
        a = MFile(ruta)
        if a.tags is None:
            a.add_tags()
        pares = {"TITLE": c.get("titulo"), "ARTIST": c.get("artista"), "ALBUM": c.get("album"),
                 "ALBUMARTIST": c.get("artista_album"), "GENRE": c.get("genero"), "DATE": c.get("anio"),
                 "TRACKNUMBER": pista or None, "ISRC": c.get("isrc"), "LIQUID_ID": c["id"]}
        for k, v in pares.items():
            if v:
                a.tags[k] = [str(v)]
        if portada:
            pic = Picture()
            pic.type, pic.mime, pic.desc, pic.data = 3, "image/jpeg", "Cover", portada
            if fmt == "flac":
                a.clear_pictures()
                a.add_picture(pic)
            else:
                a.tags["METADATA_BLOCK_PICTURE"] = [base64.b64encode(pic.write()).decode("ascii")]
        a.save()


def duracion_archivo(ruta):
    try:
        from mutagen import File as MFile
        a = MFile(ruta)
        return round(a.info.length) if a and a.info and a.info.length else 0
    except Exception:  # noqa: BLE001
        return 0


class Bitacora:
    """Logger de yt-dlp: guarda el último error para explicar por qué faltó una canción."""

    def __init__(self):
        self.last = None

    def debug(self, msg):
        pass

    def info(self, msg):
        pass

    def warning(self, msg):
        if BOT_RE.search(msg or ""):
            self.last = msg

    def error(self, msg):
        self.last = (msg or "").removeprefix("ERROR: ")


def bajar_audio(video_id, carpeta, base, fmt, log):
    """Baja el audio de un video al formato pedido. Devuelve la ruta del archivo o None."""
    f = FORMATOS[fmt]
    proc = {"key": "FFmpegExtractAudio", "preferredcodec": f["codec"]}
    if f["calidad"]:
        proc["preferredquality"] = f["calidad"]
    opts = {
        "logger": log, "format": f["formato"], "retries": 10, "fragment_retries": 10, "extractor_retries": 3,
        "socket_timeout": 30, "noplaylist": True, "http_chunk_size": 10 * 1024 * 1024,
        "concurrent_fragment_downloads": 2, "js_runtimes": {"deno": {}, "node": {}},
        "outtmpl": os.path.join(carpeta, base + ".%(ext)s"), "windowsfilenames": True, "ignoreerrors": True,
        "quiet": True, "noprogress": True, "postprocessors": [proc],
        # ffmpeg con un solo hilo: convertir una canción es rápido y así no se come todos los núcleos
        "postprocessor_args": {"ffmpeg": ["-threads", "1"]},
        "match_filter": yt_dlp.utils.match_filter_func(f"duration <=? {CFG.max_segundos}"),  # <=? deja pasar si no se sabe
    }
    if CFG.cookies:  # cada descarga con su copia: yt-dlp reescribe el archivo al terminar
        copia = os.path.join(carpeta, base + ".cookies.txt")
        shutil.copyfile(CFG.cookies, copia)
        opts["cookiefile"] = copia
    if CFG.pot_url:
        opts["extractor_args"] = {"youtubepot-bgutilhttp": {"base_url": [CFG.pot_url]}}
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            ydl.download(["https://www.youtube.com/watch?v=" + video_id])
    finally:
        if CFG.cookies:
            try:
                os.remove(os.path.join(carpeta, base + ".cookies.txt"))
            except OSError:
                pass
    ruta = os.path.join(carpeta, f"{base}.{f['ext']}")
    if os.path.isfile(ruta) and os.path.getsize(ruta) > 1024:
        return ruta
    # Restos a medias de una descarga fallida
    for nombre in os.listdir(carpeta):
        if nombre.startswith(base + "."):
            try:
                os.remove(os.path.join(carpeta, nombre))
            except OSError:
                pass
    return None


# ---------------------------------------------------------------- trabajos

def clave_hash(clave):
    return hashlib.sha256(clave.encode()).hexdigest()[:24]


def id_cancion(c, fmt):
    """Mismo id para la misma canción en el mismo formato, en cualquier copia y en cualquier dispositivo."""
    if c.get("yt"):
        base = "yt:" + c["yt"]
    elif c.get("isrc"):
        base = "isrc:" + c["isrc"]
    else:
        base = "txt:" + normal(f"{c.get('artista')} {c.get('titulo')}")
    return hashlib.sha1(f"{base}|{fmt}".encode()).hexdigest()[:20]


class Trabajo:
    CAMPOS = ("id", "dueno", "estado", "formato", "texto", "nombre_pedido", "creado", "actualizado", "playlist",
              "canciones", "aviso", "error", "error_tipo", "seq", "partes", "vuelta", "cancelado", "token",
              "desde", "tanda", "lista_total", "revisar")

    def __init__(self, **kw):
        self.id = kw.get("id") or uuid.uuid4().hex
        self.dueno = kw.get("dueno")
        self.estado = kw.get("estado", "en_cola")
        self.formato = kw.get("formato", "m4a")
        self.texto = kw.get("texto", "")
        self.nombre_pedido = kw.get("nombre_pedido", "")
        self.creado = kw.get("creado") or ahora()
        self.actualizado = kw.get("actualizado") or ahora()
        self.playlist = kw.get("playlist") or {}
        self.canciones = kw.get("canciones")  # None hasta leer los enlaces
        self.aviso = kw.get("aviso")
        self.error = kw.get("error")
        self.error_tipo = kw.get("error_tipo")
        self.seq = kw.get("seq", 0)
        self.partes = kw.get("partes")
        self.vuelta = kw.get("vuelta", 0)
        self.cancelado = kw.get("cancelado", False)
        # Tandas: de la lista completa se baja solo [desde, desde + tanda); Liquid pide la siguiente al terminar
        self.desde = max(0, int(kw.get("desde") or 0))
        self.tanda = max(0, int(kw.get("tanda") or 0))
        self.lista_total = kw.get("lista_total")
        # Revisar: antes de bajar, Liquid dice qué canciones ya tiene (biblioteca o ATK) y esas no se bajan
        self.revisar = bool(kw.get("revisar"))
        self.revisada = threading.Event()
        # Enlace de descarga de esta copia (?t=…): el gestor de descargas del teléfono no puede mandar la clave
        self.token = kw.get("token") or secrets.token_urlsafe(18)
        self.actual = None
        self.lock = threading.RLock()
        self.hilo = None
        self.bloqueos = 0

    # --- disco
    @property
    def carpeta(self):
        return os.path.join(CFG.datos, "trabajos", self.id)

    @property
    def audio(self):
        return os.path.join(self.carpeta, "audio")

    def guardar(self):
        with self.lock:
            self.actualizado = ahora()
            datos = {k: getattr(self, k) for k in self.CAMPOS}
            os.makedirs(self.carpeta, exist_ok=True)
            tmp = os.path.join(self.carpeta, "trabajo.json.tmp")
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(datos, f, ensure_ascii=False)
            os.replace(tmp, os.path.join(self.carpeta, "trabajo.json"))

    @classmethod
    def cargar(cls, tid):
        if not re.fullmatch(r"[0-9a-f]{32}", tid):
            return None
        try:
            with open(os.path.join(CFG.datos, "trabajos", tid, "trabajo.json"), encoding="utf-8") as f:
                return cls(**json.load(f))
        except (OSError, ValueError, TypeError):
            return None

    def caduca(self):
        return self.creado + CFG.horas * 3600

    # --- marcha
    def lanzar(self):
        if self.hilo and self.hilo.is_alive():
            return
        self.hilo = threading.Thread(target=self.correr, daemon=True)
        self.hilo.start()

    def correr(self):
        try:
            if self.canciones is None:
                self.estado = "leyendo"
                self.guardar()
                self.leer()
            if self.revisar and any(c["estado"] == "pendiente" for c in self.canciones):
                self.estado = "revisando"
                self.actual = "Viendo cuáles ya tienes en Liquid…"
                self.guardar()
                # Si Liquid no contesta (se cerró), se baja todo igual
                self.revisada.wait(CFG.espera_revision)
                self.actual = None
            self.estado = "bajando"
            self.guardar()
            self.bajar_pendientes()
            for vuelta in range(CFG.vueltas):
                if self.cancelado:
                    break
                fallidas = [c for c in self.canciones if c["estado"] == "falta" and not c.get("definitiva")]
                if not fallidas:
                    break
                self.estado = "reintentando"
                self.vuelta = vuelta + 1
                self.actual = f"Reintentando {len(fallidas)} canciones…"
                self.guardar()
                for _ in range(CFG.pausa * (vuelta + 1)):  # casi siempre son frenos pasajeros de YouTube
                    if self.cancelado:
                        break
                    time.sleep(1)
                for c in fallidas:
                    c["estado"] = "pendiente"
                self.bajar_pendientes()
            if self.cancelado:
                self.estado = "cancelado"
            else:
                self.terminar()
        except Exception as e:  # noqa: BLE001
            self.estado, self.error = "error", str(e)[:400]
            self.error_tipo = self.error_tipo or "lectura"
        finally:
            self.actual = None
            self.guardar()

    def leer(self):
        fuentes, _, _ = SRV.parse_sources(self.texto)
        canciones, avisos = [], []
        playlist = {"nombre": None, "creador": None, "portada": None, "descripcion": None,
                    "fuentes": [f for f in fuentes if isinstance(f, str)]}
        for k, fuente in enumerate(fuentes):
            if self.cancelado:
                return
            if len(fuentes) > 1:
                self.actual = f"Leyendo el enlace {k + 1} de {len(fuentes)}…"
            if isinstance(fuente, list):
                playlist["nombre"] = playlist["nombre"] or "Lista de canciones"
                for artista, titulo, segundos in fuente:
                    canciones.append({"fuente": "texto", "artista": artista, "titulo": titulo, "segundos": segundos})
            elif SRV.SPOTIFY_RE.match(fuente):
                extra = {}
                nombre, pistas, aviso = SRV.spotify_tracks(fuente, extra)
                if aviso:
                    avisos.append(aviso)
                for pos, (artista, titulo, segundos) in enumerate(pistas):
                    x = (extra.get("pistas") or [])
                    x = x[pos] if pos < len(x) else {}
                    canciones.append({"fuente": "spotify", "artista": artista, "titulo": titulo, "segundos": segundos,
                                      "sp": x.get("id"), "isrc": x.get("isrc"), "album": x.get("album"),
                                      "portada_url": x.get("portada"), "pista": x.get("pista"), "anio": x.get("anio")})
                playlist["nombre"] = playlist["nombre"] or nombre
                playlist["creador"] = playlist["creador"] or extra.get("creador")
                playlist["portada"] = playlist["portada"] or extra.get("portada")
                playlist["descripcion"] = playlist["descripcion"] or extra.get("descripcion")
            else:
                with yt_dlp.YoutubeDL({"extract_flat": "in_playlist", "quiet": True, "ignoreerrors": True,
                                       "socket_timeout": 30, "extractor_retries": 3, "logger": Bitacora()}) as ydl:
                    info = ydl.extract_info(fuente, download=False) or {}
                if not info:
                    raise RuntimeError("YouTube no dejó leer ese enlace. ¿La playlist es privada o el video no existe?")
                entradas = [e for e in info.get("entries") or [info] if e and e.get("id")]
                for e in entradas:
                    if e.get("title") in ("[Private video]", "[Deleted video]"):
                        continue
                    canal = e.get("channel") or e.get("uploader") or ""
                    artista, titulo = partir_titulo_youtube(e.get("title"), canal)
                    canciones.append({"fuente": "youtube", "artista": artista, "titulo": titulo,
                                      "segundos": e.get("duration") or 0, "yt": e["id"], "titulo_video": e.get("title")})
                if info.get("entries") is not None:
                    playlist["nombre"] = playlist["nombre"] or info.get("title")
                    playlist["creador"] = playlist["creador"] or info.get("channel") or info.get("uploader")
                    playlist["descripcion"] = playlist["descripcion"] or (info.get("description") or "")[:500] or None
                    miniaturas = [t for t in info.get("thumbnails") or [] if t.get("url")]
                    if miniaturas:
                        playlist["portada"] = playlist["portada"] or miniaturas[-1]["url"]
                elif entradas:  # un video suelto
                    playlist["nombre"] = playlist["nombre"] or entradas[0].get("title")
        if not canciones:
            raise RuntimeError("Esa lista no tiene canciones que se puedan copiar.")
        # Por tandas solo se baja un trozo cada vez: la lista puede ser mucho más larga
        tope = 20000 if self.tanda else CFG.max_canciones
        if len(canciones) > tope:
            avisos.append(f"La copia se quedó en las primeras {tope} canciones (el máximo por copia).")
            canciones = canciones[:tope]
        # Sin repetidas (la misma canción dos veces en la lista)
        vistas, limpias = set(), []
        for c in canciones:
            clave = c.get("yt") or c.get("sp") or normal(f"{c['artista']} {c['titulo']}")
            if clave in vistas:
                continue
            vistas.add(clave)
            limpias.append(c)
        self.lista_total = len(limpias)
        if self.desde or self.tanda:
            fin = self.desde + self.tanda if self.tanda else None
            limpias = limpias[self.desde:fin]
            if not limpias:
                raise RuntimeError("Ya no quedan canciones por copiar en esa lista.")
        # El número sigue el de la lista completa: las tandas encajan en el mismo orden
        for n, c in enumerate(limpias, self.desde + 1):
            c.update(n=n, estado="pendiente", motivo=None)
        nombre = (self.nombre_pedido or "").strip() or playlist["nombre"] or "Playlist"
        playlist["nombre"] = nombre[:80]
        self.playlist = playlist
        self.canciones = limpias
        if avisos:
            self.aviso = " ".join(dict.fromkeys(avisos))
        self.actual = None
        self.guardar()

    def bajar_pendientes(self):
        os.makedirs(self.audio, exist_ok=True)
        pendientes = [c for c in self.canciones if c["estado"] == "pendiente"]
        with ThreadPoolExecutor(CFG.hilos) as pool:
            list(pool.map(self.una, pendientes))
        self.guardar()

    def una(self, c):
        if self.cancelado or c["estado"] != "pendiente":
            return
        log = Bitacora()
        with SLOTS:
            if self.cancelado:
                return
            self.actual = f"{c.get('artista')} - {c.get('titulo')}".strip(" -")
            try:
                self.preparar(c, log)
            except Exception as e:  # noqa: BLE001  una canción que falla no detiene las demás
                log.last = log.last or str(e)
        with self.lock:
            if c["estado"] != "ok":
                c["estado"] = "falta"
                c["motivo"] = c.get("motivo") or self.explicar(log.last)
                if BOT_RE.search(log.last or ""):
                    self.bloqueos += 1
                    if self.bloqueos >= 4:
                        self.aviso = ("YouTube está frenando al servidor (pide confirmar que no es un bot). "
                                      "Las que falten se reintentan solas; si sigue, añade cookies o el proveedor de tokens (mira el README).")
            else:
                self.bloqueos = 0
            ok = sum(1 for x in self.canciones if x["estado"] == "ok")
            if ok % 5 == 0:
                self.guardar()

    @staticmethod
    def explicar(error):
        e = error or ""
        if BOT_RE.search(e):
            return "YouTube frenó la descarga un rato."
        if re.search(r"private|privado", e, re.I):
            return "El video es privado."
        if re.search(r"age|edad|inappropriate", e, re.I):
            return "YouTube pide iniciar sesión (restricción de edad)."
        if re.search(r"not available|unavailable|no disponible|copyright|blocked", e, re.I):
            return "El video no está disponible en el país del servidor."
        if re.search(r"duration|larga", e, re.I):
            return "Dura demasiado (más de %d minutos)." % (CFG.max_segundos // 60)
        return (e[:200] or "No se pudo bajar.")

    def preparar(self, c, log):
        fmt = self.formato
        # 1. Datos: Spotify ya trae casi todo; Deezer completa (y corrige nombres sacados de un título de YouTube)
        if not c.get("enriquecida"):
            dz = deezer_datos(c.get("artista"), c.get("titulo"), c.get("segundos"), c.get("isrc"))
            # Del título de un video el artista sale a veces mal escrito («daft punk», «KarolG»): se usa el de Deezer.
            # El título se queda como estaba (Deezer añade «Radio Edit», «feat.»…); lo que escribiste tú no se toca.
            if c["fuente"] == "youtube" and dz.get("dz_artista") and parecido(dz["dz_artista"], c.get("artista")) >= 0.5:
                c["artista"] = dz["dz_artista"]
            for k in ("album", "genero", "anio", "pista", "disco", "isrc", "artista_album", "portada_url"):
                if dz.get(k) and not c.get(k):
                    c[k] = dz[k]
            c["enriquecida"] = True
        # 2. El video
        if not c.get("yt"):
            v = buscar_youtube(c.get("artista"), c.get("titulo"), c.get("segundos"), log)
            if not v:
                c["motivo"] = log.last and self.explicar(log.last) or "No se encontró en YouTube."
                c["definitiva"] = not BOT_RE.search(log.last or "")
                return
            c["yt"] = v["id"]
            c["segundos"] = c.get("segundos") or v["segundos"]
        if c.get("segundos") and c["segundos"] > CFG.max_segundos:
            c["motivo"], c["definitiva"] = self.explicar("duration"), True
            return
        c["id"] = id_cancion(c, fmt)
        base = f"{c['n']:05d}"
        # 3. Si ya estaba (el servidor se reinició a medias), no se baja otra vez
        ruta = os.path.join(self.audio, f"{base}.{FORMATOS[fmt]['ext']}")
        if not (os.path.isfile(ruta) and c.get("bytes") == os.path.getsize(ruta)):
            ruta = bajar_audio(c["yt"], self.audio, base, fmt, log)
            if not ruta:
                if not log.last:
                    c["motivo"] = "Dura demasiado." if c.get("segundos", 0) > CFG.max_segundos else None
                return
            # 4. Portada: la del disco (Spotify o Deezer) o, si no, la miniatura del video recortada
            portada = http_bytes(c["portada_url"]) if c.get("portada_url") else None
            if not portada:
                for tam in ("maxresdefault", "hqdefault"):
                    crudo = http_bytes(f"https://i.ytimg.com/vi/{c['yt']}/{tam}.jpg")
                    portada = crudo and portada_cuadrada(crudo, os.path.join(self.audio, base + ".jpg"))
                    if portada:
                        break
            etiquetar(ruta, fmt, c, portada)
            if portada:
                with open(os.path.join(self.audio, base + ".cover.jpg"), "wb") as f:
                    f.write(portada)
        c["bytes"] = os.path.getsize(ruta)
        c["segundos"] = duracion_archivo(ruta) or c.get("segundos") or 0
        c["archivo"] = os.path.basename(ruta)
        with self.lock:
            self.seq += 1
            c["seq"] = self.seq
            c["estado"], c["motivo"] = "ok", None

    def terminar(self):
        ok = [c for c in self.canciones if c["estado"] == "ok"]
        if not ok and any(c["estado"] == "tengo" for c in self.canciones):  # ya las tenía todas: nada que bajar
            self.partes = []
            self.estado = "listo"
            return
        if not ok:
            todas_bot = all(BOT_RE.search(c.get("motivo") or "") or "frenó" in (c.get("motivo") or "") for c in self.canciones)
            self.estado = "error"
            self.error_tipo = "bloqueo" if todas_bot else "nada"
            self.error = ("YouTube bloqueó al servidor: no se pudo bajar ninguna canción. Prueba más tarde o configura cookies."
                          if todas_bot else "No se pudo bajar ninguna canción de esa lista.")
            return
        self.partes = self.planear_partes(ok)
        self.estado = "listo"

    def planear_partes(self, ok):
        """Trozos de hasta PARTE_CANCIONES canciones y PARTE_MB, en el orden de la playlist."""
        limite = CFG.parte_mb * 2 ** 20
        partes, actual, peso = [], [], 0
        for c in sorted(ok, key=lambda x: x["n"]):
            if actual and (len(actual) >= CFG.parte_canciones or peso + c["bytes"] > limite):
                partes.append(actual)
                actual, peso = [], 0
            actual.append(c["n"])
            peso += c["bytes"]
        if actual:
            partes.append(actual)
        return [{"n": i + 1, "canciones": p, "bytes": sum(self.por_n(x)["bytes"] for x in p)} for i, p in enumerate(partes)]

    def por_n(self, n):
        return next((c for c in self.canciones or [] if c["n"] == n), None)

    # --- paquete
    def cancion_publica(self, c):
        return {k: c.get(k) for k in ("n", "seq", "id", "titulo", "artista", "artista_album", "album", "genero", "anio",
                                      "pista", "disco", "segundos", "bytes", "isrc", "yt", "sp", "fuente")} | {
            "ext": FORMATOS[self.formato]["ext"], "mime": FORMATOS[self.formato]["mime"]}

    def nombre_archivo(self, c, ancho):
        nombre = SRV.safe_name(f"{c.get('artista') or ''} - {c.get('titulo') or ''}".strip(" -"), "Cancion")
        return f"{c['n']:0{ancho}d} - {nombre}.{FORMATOS[self.formato]['ext']}"

    def manifiesto_base(self):
        p = self.playlist or {}
        return {
            "formato": FORMATO_PAQUETE, "version": VERSION_PAQUETE, "motor": "playlist-mp3/" + VERSION,
            "trabajo": self.id, "creado": iso(self.creado), "audio": self.formato,
            "playlist": {"nombre": p.get("nombre"), "creador": p.get("creador"), "portada": p.get("portada"),
                         "descripcion": p.get("descripcion"), "fuentes": p.get("fuentes") or [],
                         "total": len(self.canciones or [])},
        }

    def ruta_parte(self, k):
        return os.path.join(self.carpeta, "partes", f"parte-{k:02d}.zip")

    def nombre_parte(self, k):
        nombre = SRV.safe_name(self.playlist.get("nombre"), "playlist")
        total = len(self.partes or [])
        return f"{nombre}.zip" if total == 1 else f"{nombre} - parte {k:02d} de {total:02d}.zip"

    def zip_parte(self, k):
        """Arma (una vez) el ZIP de la parte k: carpeta con los audios, la lista en texto y liquid.json."""
        parte = next((p for p in self.partes or [] if p["n"] == k), None)
        if not parte:
            return None
        ruta = self.ruta_parte(k)
        if os.path.isfile(ruta):
            return ruta
        with self.lock:
            if os.path.isfile(ruta):
                return ruta
            os.makedirs(os.path.dirname(ruta), exist_ok=True)
            total = len(self.canciones)
            ancho = max(3, len(str(total)))
            canciones = [self.por_n(n) for n in parte["canciones"]]
            nombre = SRV.safe_name(self.playlist.get("nombre"), "playlist")
            carpeta = f"{nombre} {canciones[0]['n']:0{ancho}d}-{canciones[-1]['n']:0{ancho}d}"
            tmp = ruta + ".tmp"
            lista = []
            with zipfile.ZipFile(tmp, "w", zipfile.ZIP_STORED, allowZip64=True) as z:  # el audio ya va comprimido
                for c in canciones:
                    interno = f"{carpeta}/{self.nombre_archivo(c, ancho)}"
                    z.write(os.path.join(self.audio, c["archivo"]), interno)
                    info = z.getinfo(interno)
                    lista.append(self.cancion_publica(c) | {"archivo": interno, "crc32": f"{info.CRC:08x}"})
                man = self.manifiesto_base()
                man["parte"] = {"n": k, "de": len(self.partes), "canciones": len(lista)}
                man["canciones"] = lista
                if k == len(self.partes):
                    man["faltan"] = [{"n": c["n"], "artista": c.get("artista"), "titulo": c.get("titulo"), "motivo": c.get("motivo")}
                                     for c in self.canciones if c["estado"] != "ok"]
                z.writestr("liquid.json", json.dumps(man, ensure_ascii=False, indent=1))
                texto = [self.playlist.get("nombre") or "", f"Parte {k} de {len(self.partes)} · {len(lista)} canciones", ""]
                texto += [f"{c['n']:0{ancho}d} - {c.get('artista')} - {c.get('titulo')}" for c in canciones]
                z.writestr(f"{nombre}.txt", SRV.windows_text(texto))
            os.replace(tmp, ruta)
            return ruta

    def publico(self, desde=0):
        cs = self.canciones or []
        ok = [c for c in cs if c["estado"] == "ok"]
        faltan = [c for c in cs if c["estado"] == "falta"]
        nuevas = sorted((c for c in ok if c.get("seq", 0) > desde), key=lambda c: c["seq"])[:400]
        return {
            "id": self.id, "estado": self.estado, "formato": self.formato, "version": VERSION,
            "creado": iso(self.creado), "caduca": iso(self.caduca()),
            "playlist": self.playlist, "total": len(cs), "listas": len(ok), "faltan": len(faltan),
            "pendientes": sum(1 for c in cs if c["estado"] == "pendiente"), "actual": self.actual, "aviso": self.aviso,
            "error": self.error, "error_tipo": self.error_tipo, "seq": self.seq, "vuelta": self.vuelta, "descarga": self.token,
            "orden": [c["n"] for c in cs],
            "desde": self.desde, "lista_total": self.lista_total or len(cs),
            "ya_tenia": sum(1 for c in cs if c["estado"] == "tengo"),
            "lista": [{"n": c["n"], "artista": c.get("artista"), "titulo": c.get("titulo"), "segundos": c.get("segundos"),
                       "album": c.get("album"), "isrc": c.get("isrc")} for c in cs] if self.estado == "revisando" else [],
            "siguiente": self.siguiente(),
            "canciones": [self.cancion_publica(c) for c in nuevas],
            "mas": len([c for c in ok if c.get("seq", 0) > desde]) > len(nuevas),
            "fallidas": [{"n": c["n"], "artista": c.get("artista"), "titulo": c.get("titulo"), "motivo": c.get("motivo")} for c in faltan]
            if self.estado in TERMINADOS else [],
            "partes": [{"n": p["n"], "canciones": len(p["canciones"]), "bytes": p["bytes"], "nombre": self.nombre_parte(p["n"])}
                       for p in self.partes or []] if self.estado == "listo" else [],
        }

    def siguiente(self):
        """Dónde empieza la próxima tanda, o None si esta es la última."""
        if not self.tanda or self.lista_total is None:
            return None
        fin = self.desde + self.tanda
        return fin if fin < self.lista_total else None

    def borrar(self):
        self.cancelado = True
        shutil.rmtree(self.carpeta, ignore_errors=True)


# ---------------------------------------------------------------- espacio y limpieza

def uso_datos():
    total = 0
    for raiz, _, archivos in os.walk(CFG.datos):
        for a in archivos:
            try:
                total += os.path.getsize(os.path.join(raiz, a))
            except OSError:
                pass
    return total


def hay_espacio():
    try:
        libre = shutil.disk_usage(CFG.datos).free
    except OSError:
        return True
    return libre > CFG.libre_gb * 2 ** 30 and uso_datos() < CFG.max_gb * 2 ** 30


def _limpieza():
    while True:
        try:
            for tid, t in list(TRABAJOS.items()):
                if ahora() > t.caduca() and t.estado not in EN_MARCHA:
                    t.borrar()
                    with TRABAJOS_LOCK:
                        TRABAJOS.pop(tid, None)
        except Exception:  # noqa: BLE001
            pass
        time.sleep(600)


# ---------------------------------------------------------------- HTTP

def es_local(handler):
    """Solo cuenta como local una conexión directa desde este equipo (no la de un proxy o túnel: Caddy,
    Cloudflare o Tailscale Funnel, que llegan desde 127.0.0.1 pero con sus cabeceras)."""
    if any(handler.headers.get(h) for h in ("X-Forwarded-For", "Cf-Connecting-Ip", "Forwarded", "X-Real-Ip", "Tailscale-Funnel-Request")):
        return False
    return handler.client_address[0] in ("127.0.0.1", "::1", "::ffff:127.0.0.1")


def autorizar(handler):
    """Devuelve de quién es la petición: el hash de la clave, «local», «libre:…» (motor abierto) o None si no puede pasar."""
    cabecera = handler.headers.get("Authorization") or ""
    clave = cabecera[7:].strip() if cabecera.lower().startswith("bearer ") else ""
    if CFG.claves:
        for buena in CFG.claves:
            if clave and hmac.compare_digest(clave.encode(), buena.encode()):
                return clave_hash(clave)
    elif es_local(handler):
        return "local"
    # La contraseña del dispositivo no se compara con nada: separa las copias de cada quien, por eso no puede ser corta
    if CFG.abierto and 16 <= len(clave) <= 200:
        return LIBRE + clave_hash(clave)
    return None


def origen_valido(origen):
    if not origen:
        return None
    o = origen.rstrip("/")
    if o in CFG.origenes or "*" in CFG.origenes:
        return o
    if re.fullmatch(r"http://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?", o):
        return o
    return None


def cors(handler):
    o = origen_valido(handler.headers.get("Origin"))
    if o:
        handler.send_header("Access-Control-Allow-Origin", o)
        handler.send_header("Vary", "Origin")
        handler.send_header("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges, Content-Disposition")


def responder(handler, obj, code=200):
    cuerpo = json.dumps(obj, ensure_ascii=False).encode()
    handler.send_response(code)
    cors(handler)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Content-Length", str(len(cuerpo)))
    handler.end_headers()
    handler.wfile.write(cuerpo)
    return True


def fallo(handler, code, mensaje, tipo=None):
    return responder(handler, {"error": mensaje, "tipo": tipo}, code)


def servir_archivo(handler, ruta, tipo, nombre=None):
    """Sirve un archivo con soporte de Range: un corte de red no obliga a empezar de cero."""
    tam = os.path.getsize(ruta)
    inicio, fin = 0, tam - 1
    rango = handler.headers.get("Range") or ""
    m = re.fullmatch(r"bytes=(\d*)-(\d*)", rango.strip())
    parcial = False
    if m and (m.group(1) or m.group(2)):
        if m.group(1):
            inicio = int(m.group(1))
            fin = min(int(m.group(2)), tam - 1) if m.group(2) else tam - 1
        else:
            inicio = max(0, tam - int(m.group(2)))
        if inicio > fin or inicio >= tam:
            handler.send_response(416)
            cors(handler)
            handler.send_header("Content-Range", f"bytes */{tam}")
            handler.send_header("Content-Length", "0")
            handler.end_headers()
            return True
        parcial = True
    handler.send_response(206 if parcial else 200)
    cors(handler)
    handler.send_header("Content-Type", tipo)
    handler.send_header("Accept-Ranges", "bytes")
    handler.send_header("Cache-Control", "private, max-age=3600")
    handler.send_header("Content-Length", str(fin - inicio + 1))
    if parcial:
        handler.send_header("Content-Range", f"bytes {inicio}-{fin}/{tam}")
    if nombre:
        handler.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{urllib.parse.quote(nombre)}")
    handler.end_headers()
    if handler.command == "HEAD":
        return True
    try:
        with open(ruta, "rb") as f:
            f.seek(inicio)
            falta = fin - inicio + 1
            while falta > 0:
                trozo = f.read(min(256 * 1024, falta))
                if not trozo:
                    break
                handler.wfile.write(trozo)
                falta -= len(trozo)
    except (BrokenPipeError, ConnectionResetError):
        pass  # el teléfono cortó: lo pedirá otra vez desde donde iba
    return True


def leer_json(handler):
    try:
        largo = int(handler.headers.get("Content-Length") or 0)
    except ValueError:
        largo = 0
    if largo > 512 * 1024:
        return None
    try:
        return json.loads(handler.rfile.read(largo) or b"{}")
    except ValueError:
        return None


def activos_de(dueno):
    return [t for t in TRABAJOS.values() if t.dueno == dueno and t.estado in EN_MARCHA]


def sin_turno(dueno):
    """Mensaje si no se puede empezar otra copia ahora, o None."""
    if len(activos_de(dueno)) >= CFG.max_activos:
        return f"Ya tienes {CFG.max_activos} copias en marcha: espera a que termine alguna."
    if (dueno or "").startswith(LIBRE):
        libres = sum(1 for t in list(TRABAJOS.values()) if (t.dueno or "").startswith(LIBRE) and t.estado in EN_MARCHA)
        if libres >= CFG.max_libres:
            return "Hay mucha gente copiando ahora mismo. Prueba en unos minutos."
    return None


def atender(handler):
    """Atiende /api/liquid/*. Devuelve True si la petición era suya."""
    ruta = urllib.parse.urlsplit(handler.path)
    if not ruta.path.startswith(PREFIJO):
        return False
    resto = ruta.path[len(PREFIJO):].rstrip("/") or "/"
    params = urllib.parse.parse_qs(ruta.query)
    metodo = handler.command

    if metodo == "OPTIONS":
        handler.send_response(204)
        cors(handler)
        handler.send_header("Access-Control-Allow-Methods", "GET, HEAD, POST, DELETE, OPTIONS")
        handler.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type, Range")
        handler.send_header("Access-Control-Allow-Private-Network", "true")  # Liquid en https hablando con un motor en 127.0.0.1
        handler.send_header("Access-Control-Max-Age", "86400")
        handler.send_header("Content-Length", "0")
        handler.end_headers()
        return True

    if resto == "/salud" and metodo in ("GET", "HEAD"):
        dueno = autorizar(handler)
        return responder(handler, {"ok": True, "version": VERSION, "ytdlp": yt_dlp.version.__version__,
                                   "formatos": [f for f in FORMATOS if f in CFG.formatos], "clave": bool(CFG.claves),
                                   "abierto": CFG.abierto, "autorizado": bool(dueno),
                                   "spotify": bool(SRV.spotify_keys()), "espacio": hay_espacio(),
                                   "parte_canciones": CFG.parte_canciones, "parte_mb": CFG.parte_mb,
                                   "max_canciones": CFG.max_canciones, "horas": CFG.horas, "tandas": True, "revisar": True})

    dueno = autorizar(handler)
    if not dueno:
        # Sin clave solo se puede bajar un archivo de una copia con su enlace de descarga (?t=…)
        m = re.fullmatch(r"/trabajos/([0-9a-f]{32})/(?:cancion|parte|portada)/\d{1,5}", resto)
        t = TRABAJOS.get(m.group(1)) if m else None
        token = (params.get("t") or [""])[0]
        if not (t and token and metodo in ("GET", "HEAD") and hmac.compare_digest(token.encode(), t.token.encode())):
            return fallo(handler, 401, "Falta la clave del motor o no es correcta.", "clave")
        dueno = "enlace"

    if dueno == "enlace":
        pass
    elif resto == "/trabajos" and metodo == "POST":
        datos = leer_json(handler)
        if datos is None:
            return fallo(handler, 400, "Petición no válida.")
        texto = str(datos.get("texto") or "")[:200_000]
        # Las copias para Liquid van siempre en M4A: el audio original sin recodificar (lo más rápido y
        # ligero para el servidor) y que suena en todos los teléfonos. MOTOR_FORMATOS abre otros si hace falta
        fmt = str(datos.get("formato") or "m4a").lower()
        if fmt not in CFG.formatos:
            fmt = "m4a"
        fuentes, enlaces, malas = SRV.parse_sources(texto)
        if not fuentes and not malas:
            return fallo(handler, 400, "Pega un enlace de YouTube o de Spotify, o canciones con el formato Artista – Título.", "vacio")
        if malas:
            mostrar = ", ".join(map(str, malas[:10])) + ("…" if len(malas) > 10 else "")
            return fallo(handler, 400, f"No entendí la línea {mostrar}. Cada línea debe ser un enlace de YouTube o de Spotify, "
                                       "o una canción con el formato Artista – Título.", "linea")
        if enlaces > SRV.MAX_LINKS:
            return fallo(handler, 400, f"Pega como máximo {SRV.MAX_LINKS} enlaces a la vez.")
        espera = sin_turno(dueno)
        if espera:
            return fallo(handler, 429, espera, "ocupado")
        if not hay_espacio():
            return fallo(handler, 507, "El servidor no tiene espacio ahora mismo. Prueba en unas horas.", "espacio")
        try:
            desde = max(0, int(datos.get("desde") or 0))
            tanda = max(0, min(CFG.max_canciones, int(datos.get("tanda") if datos.get("tanda") is not None else CFG.tanda)))
        except (TypeError, ValueError):
            return fallo(handler, 400, "desde y tanda deben ser números.")
        t = Trabajo(dueno=dueno, formato=fmt, texto=texto, nombre_pedido=str(datos.get("nombre") or "")[:80],
                    desde=desde, tanda=tanda, revisar=bool(datos.get("revisar")))
        with TRABAJOS_LOCK:
            TRABAJOS[t.id] = t
        t.guardar()
        t.lanzar()
        return responder(handler, {"id": t.id, "estado": t.estado}, 201)

    elif resto == "/trabajos" and metodo == "GET":
        mios = sorted((t for t in TRABAJOS.values() if t.dueno == dueno), key=lambda t: -t.creado)[:30]
        return responder(handler, {"trabajos": [{"id": t.id, "estado": t.estado, "nombre": (t.playlist or {}).get("nombre"),
                                                 "total": len(t.canciones or []), "creado": iso(t.creado)} for t in mios]})

    m = re.fullmatch(r"/trabajos/([0-9a-f]{32})(?:/(cancion|parte|portada)/(\d{1,5})|/(reintentar|saltar))?", resto)
    if not m:
        return fallo(handler, 404, "No existe.")
    t = TRABAJOS.get(m.group(1))
    if not t:
        return fallo(handler, 404, "Esa copia ya no está en el servidor (se borran a los pocos días). Vuelve a pedirla.", "caducado")
    tipo, num, accion = m.group(2), m.group(3), m.group(4)

    if not tipo and not accion:
        if metodo == "GET":
            try:
                desde = int((params.get("desde") or ["0"])[0])
            except ValueError:
                desde = 0
            return responder(handler, t.publico(desde))
        if metodo == "DELETE":
            if t.dueno != dueno:
                return fallo(handler, 403, "Solo quien pidió la copia puede borrarla.")
            t.borrar()
            with TRABAJOS_LOCK:
                TRABAJOS.pop(t.id, None)
            return responder(handler, {"ok": True})
    if accion == "saltar" and metodo == "POST":
        # Liquid ya tiene estas canciones: no se bajan (solo mientras la copia se está revisando)
        datos = leer_json(handler) or {}
        try:
            ns = {int(n) for n in (datos.get("ns") or [])[:20000]}
        except (TypeError, ValueError):
            return fallo(handler, 400, "ns debe ser una lista de números.")
        with t.lock:
            if t.estado in ("leyendo", "revisando", "en_cola"):
                for c in t.canciones or []:
                    if c["n"] in ns and c["estado"] == "pendiente":
                        c["estado"] = "tengo"
            t.guardar()
        t.revisada.set()
        return responder(handler, {"ok": True, "ya_tenia": sum(1 for c in t.canciones or [] if c["estado"] == "tengo")})

    if accion == "reintentar" and metodo == "POST":
        if t.estado not in ("listo", "error") or not any(c["estado"] == "falta" for c in t.canciones or []):
            return fallo(handler, 409, "No hay canciones que reintentar.")
        espera = sin_turno(t.dueno)
        if espera:
            return fallo(handler, 429, espera, "ocupado")
        for c in t.canciones:
            if c["estado"] == "falta":
                c.update(estado="pendiente", definitiva=False, motivo=None)
        shutil.rmtree(os.path.join(t.carpeta, "partes"), ignore_errors=True)
        t.partes, t.error, t.error_tipo, t.estado = None, None, None, "en_cola"
        t.guardar()
        t.lanzar()
        return responder(handler, {"ok": True})
    if tipo == "cancion" and metodo in ("GET", "HEAD"):
        c = t.por_n(int(num))
        if not c or c["estado"] != "ok" or not os.path.isfile(os.path.join(t.audio, c.get("archivo") or "-")):
            return fallo(handler, 404, "Esa canción no está lista.")
        return servir_archivo(handler, os.path.join(t.audio, c["archivo"]), FORMATOS[t.formato]["mime"])
    if tipo == "portada" and metodo in ("GET", "HEAD"):
        ruta_p = os.path.join(t.audio, f"{int(num):05d}.cover.jpg")
        if not os.path.isfile(ruta_p):
            return fallo(handler, 404, "Sin portada.")
        return servir_archivo(handler, ruta_p, "image/jpeg")
    if tipo == "parte" and metodo in ("GET", "HEAD"):
        if t.estado != "listo":
            return fallo(handler, 409, "La copia aún no termina.")
        ruta_z = t.zip_parte(int(num))
        if not ruta_z:
            return fallo(handler, 404, "Esa parte no existe.")
        return servir_archivo(handler, ruta_z, "application/zip", t.nombre_parte(int(num)))
    return fallo(handler, 405, "Método no permitido.")
