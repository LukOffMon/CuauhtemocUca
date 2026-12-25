#!/usr/bin/env python3
"""Playlist (YouTube o Spotify) o lista de canciones pegada → MP3 (ZIP). Servidor mínimo: sirve index.html y una API de trabajos.

Uso:  pip install -r requirements.txt   (y tener ffmpeg instalado)
      python3 server.py                 → http://127.0.0.1:8000
"""
import base64
import json
import os
import re
import shutil
import ssl
import sys
import tempfile
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import uuid
import zipfile
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

import certifi  # viene con yt-dlp[default]
import yt_dlp
from yt_dlp.postprocessor import MetadataParserPP

import liquid_motor

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", 8000))
# En un servidor (Docker) las claves y la sesión de Spotify van en la carpeta de datos, que sobrevive a las actualizaciones
DATOS_SPOTIFY = os.environ.get("MOTOR_DATOS") or HERE
KEYS_FILE = os.path.join(DATOS_SPOTIFY, "spotify.json")
TOKEN_FILE = os.path.join(DATOS_SPOTIFY, "spotify_token.json")  # sesión de Spotify guardada; es privada, igual que spotify.json
# Tiene que ser idéntico al Redirect URI de la app en developer.spotify.com (en un servidor, su dirección https)
REDIRECT_URI = os.environ.get("MOTOR_URL_PUBLICA", "").rstrip("/") or f"http://127.0.0.1:{PORT}"
LOGIN_STATES = set()
WORKERS = 6  # canciones que se bajan a la vez; con muchas más YouTube puede bloquear un rato
SPLIT_SIZE = 100  # canciones por carpeta cuando se marca "Separar en carpetas de 100"
MAX_LINKS = 30  # enlaces que se pueden pegar juntos para un solo ZIP
MAX_SONGS = 1000  # canciones sueltas ("Artista – Título") que se pueden pegar juntas
SLOTS = threading.Semaphore(WORKERS)  # límite total, aunque haya varias descargas (pestañas) a la vez
RETRY_ROUNDS = 2  # vueltas extra para las canciones que fallaron
RETRY_PAUSE = 15  # segundos de espera antes de cada vuelta extra
JOBS = {}
# Certificados de certifi: en Windows a Python le faltan raíces que Windows baja solo, y Spotify fallaba con
# CERTIFICATE_VERIFY_FAILED, que se veía como "No hay conexión con Spotify".
SSL_CTX = ssl.create_default_context(cafile=certifi.where())


YOUTUBE_RE = re.compile(r"^https?://([\w-]+\.)?(youtube\.com|youtu\.be)/")
SPOTIFY_RE = re.compile(r"^https?://open\.spotify\.com/(?:intl-[\w-]+/)?(playlist|album|track)/(\w+)")


WINDOWS_RESERVED = {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))}


def safe_name(text, fallback):
    """Deja solo caracteres seguros en cualquier PC: quita acentos (á→a, ñ→n), emojis y símbolos raros."""
    text = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode()
    text = re.sub(r"[^A-Za-z0-9 ()&,'!._-]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip(" .-_")[:120].rstrip(" .-_")
    if not re.search(r"[A-Za-z]", text):  # p. ej. un título solo en japonés queda vacío o en solo números
        text = f"{text} - {fallback}" if text else fallback
    if text.split(".")[0].upper() in WINDOWS_RESERVED:
        text = "_" + text
    return text


def ydl_opts(work, outtmpl, log, pre=()):
    return {
        "logger": log,
        "format": "bestaudio/best",
        "retries": 10,  # reintenta si la conexión se corta a media canción
        "fragment_retries": 10,
        "extractor_retries": 3,
        "socket_timeout": 30,
        "noplaylist": True,
        "http_chunk_size": 10 * 1024 * 1024,  # pedir el audio en trozos evita que YouTube frene la descarga
        "concurrent_fragment_downloads": 4,
        "js_runtimes": {"deno": {}, "node": {}},
        "outtmpl": os.path.join(work, outtmpl),
        "restrictfilenames": False,
        "windowsfilenames": True,
        "ignoreerrors": True,
        "quiet": True,
        "noprogress": True,
        "writethumbnail": True,
        "postprocessors": [
            *pre,
            {"key": "FFmpegExtractAudio", "preferredcodec": "mp3", "preferredquality": "320"},
            {"key": "FFmpegMetadata"},
            {"key": "EmbedThumbnail"},
        ],
    }


def spotify_keys():
    """Claves propias de la API de Spotify (variables SPOTIFY_CLIENT_ID/SECRET o spotify.json), si el usuario las creó.
    Sin ellas solo se leen 100 canciones."""
    env_id, env_secret = os.environ.get("SPOTIFY_CLIENT_ID", "").strip(), os.environ.get("SPOTIFY_CLIENT_SECRET", "").strip()
    if env_id and env_secret:
        return env_id, env_secret
    try:
        with open(KEYS_FILE, encoding="utf-8") as f:
            keys = json.load(f)
        return keys["client_id"].strip(), keys["client_secret"].strip()
    except (OSError, ValueError, KeyError, AttributeError):
        return None


def save_spotify_keys(client_id, client_secret):
    """Comprueba las claves con Spotify y las guarda en spotify.json. Devuelve un mensaje de error o None."""
    client_id, client_secret = client_id.strip(), client_secret.strip()
    if not re.fullmatch(r"[0-9a-fA-F]{32}", client_id) or not re.fullmatch(r"[0-9a-fA-F]{32}", client_secret):
        return "El Client ID y el Client Secret son códigos de 32 letras y números. Cópialos de nuevo desde developer.spotify.com."
    try:
        spotify_token_request({"grant_type": "client_credentials"}, client_id, client_secret)
    except urllib.error.HTTPError:
        return "Spotify rechazó esas claves. Revisa que el Client ID y el Client Secret sean de la misma app."
    except OSError:
        return "No hay conexión con Spotify. Revisa tu internet."
    with open(KEYS_FILE, "w", encoding="utf-8") as f:
        json.dump({"client_id": client_id, "client_secret": client_secret}, f, indent=2)
    return None


def spotify_token_request(fields, client_id, client_secret):
    auth = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
    req = urllib.request.Request("https://accounts.spotify.com/api/token", data=urllib.parse.urlencode(fields).encode(),
                                 headers={"Authorization": "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded"})
    return json.load(urllib.request.urlopen(req, timeout=20, context=SSL_CTX))


def save_refresh_token(refresh):
    with open(TOKEN_FILE, "w", encoding="utf-8") as f:
        json.dump({"refresh_token": refresh}, f)


def spotify_user_token(client_id, client_secret):
    """Token de la sesión de Spotify que el usuario inició en la página (spotify_token.json), o None."""
    try:
        with open(TOKEN_FILE, encoding="utf-8") as f:
            refresh = json.load(f)["refresh_token"]
        res = spotify_token_request({"grant_type": "refresh_token", "refresh_token": refresh}, client_id, client_secret)
    except (OSError, ValueError, KeyError, urllib.error.HTTPError):
        return None  # nunca inició sesión, o la sesión venció o fue revocada
    if res.get("refresh_token"):
        save_refresh_token(res["refresh_token"])
    return res["access_token"]


def spotify_api_get(path, token):
    req = urllib.request.Request(path if path.startswith("https://") else "https://api.spotify.com/v1/" + path,
                                 headers={"Authorization": "Bearer " + token})
    return json.load(urllib.request.urlopen(req, timeout=20, context=SSL_CTX))


class SpotifyPremiumRequired(Exception):
    """Spotify bloquea su API si el dueño de la app (developer.spotify.com) no tiene Premium activo."""


def spotify_api_tracks(kind, sid, token, extra=None):
    """Lista completa con la API oficial de Spotify, página por página (sin el límite de 100).

    extra (opcional) recibe los datos que usa Liquid: creador, portada y descripción de la lista, y por canción
    su id, ISRC, álbum, portada, número y año (en el mismo orden que las canciones)."""
    extra = {} if extra is None else extra
    pistas = extra.setdefault("pistas", [])

    def track(t):
        album = t.get("album") or {}
        imagenes = album.get("images") or []
        pistas.append({"id": t.get("id"), "isrc": (t.get("external_ids") or {}).get("isrc"), "album": album.get("name"),
                       "portada": imagenes[0]["url"] if imagenes else None, "pista": t.get("track_number"),
                       "anio": (album.get("release_date") or "")[:4] or None})
        return ", ".join(a["name"] for a in t["artists"]), t["name"], (t.get("duration_ms") or 0) / 1000

    try:
        if kind == "track":
            t = spotify_api_get(f"tracks/{sid}", token)
            imagenes = (t.get("album") or {}).get("images") or []
            extra.update(creador=", ".join(a["name"] for a in t.get("artists") or []) or None,
                         portada=imagenes[0]["url"] if imagenes else None)
            return t["name"], [track(t)]
        info = spotify_api_get(f"{kind}s/{sid}", token)
        imagenes = info.get("images") or (info.get("album") or {}).get("images") or []
        extra.update(creador=(info.get("owner") or {}).get("display_name") or ", ".join(a["name"] for a in info.get("artists") or []) or None,
                     portada=imagenes[0]["url"] if imagenes else None,
                     descripcion=re.sub(r"<[^>]+>", "", info.get("description") or "")[:500] or None)
        if kind == "playlist":
            page = spotify_api_get(f"playlists/{sid}/items?limit=50", token)
        else:
            page = info["tracks"]
        tracks = []
        while page:
            for item in page["items"]:
                t = (item.get("item") or item.get("track")) if kind == "playlist" else item
                if t and t.get("name") and t.get("artists") and not t.get("is_local"):  # huecos, archivos locales, podcasts
                    tracks.append(track(t))
            page = spotify_api_get(page["next"], token) if page.get("next") else None
        return info["name"], tracks
    except urllib.error.HTTPError as e:
        if e.code == 403 and b"premium" in e.read().lower():
            raise SpotifyPremiumRequired from e
        if e.code in (401, 403):
            raise RuntimeError("Spotify solo deja leer playlists tuyas o en las que colaboras. "
                               "Copia las canciones a una playlist tuya y usa ese enlace (mira el README).") from e
        if e.code == 404:
            raise RuntimeError("Spotify no encontró esa lista. ¿Es privada o una lista hecha por Spotify?") from e
        raise


def spotify_tracks(url, extra=None):
    """Lee nombre y canciones (artista, título, segundos), más un aviso si la lista quedó cortada en 100.

    extra (opcional, para Liquid) recibe creador, portada y los datos de cada canción que se puedan leer."""
    extra = {} if extra is None else extra
    kind, sid = SPOTIFY_RE.match(url).groups()
    keys = spotify_keys()
    premium_needed = False
    if keys:
        token = spotify_user_token(*keys)
        if not token and kind != "playlist":  # álbumes y canciones se leen sin iniciar sesión
            try:
                token = spotify_token_request({"grant_type": "client_credentials"}, *keys)["access_token"]
            except urllib.error.HTTPError as e:
                raise RuntimeError("Spotify rechazó las claves de spotify.json. Revisa el Client ID y el Client Secret.") from e
        if token:
            try:
                name, tracks = spotify_api_tracks(kind, sid, token, extra)
                return name, tracks, None
            except SpotifyPremiumRequired:
                premium_needed = True  # se lee como sin claves (máximo 100 canciones)
                extra.clear()
    req = urllib.request.Request(f"https://open.spotify.com/embed/{kind}/{sid}", headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=20, context=SSL_CTX).read().decode()
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html, re.S)
    if not m:
        raise RuntimeError("No se pudo leer el enlace de Spotify. Revisa que la playlist sea pública.")
    entity = json.loads(m.group(1))["props"]["pageProps"]["state"]["data"]["entity"]
    tracks = []
    for t in entity.get("trackList") or [entity]:
        artist = t.get("subtitle") or ", ".join(a["name"] for a in t.get("artists") or [])
        tracks.append((artist.replace(" ", " "), t.get("title") or t.get("name"), (t.get("duration") or 0) / 1000))
        uri = t.get("uri") or ""
        extra.setdefault("pistas", []).append({"id": uri.rsplit(":", 1)[-1] if uri.startswith("spotify:track:") else None})
    fuentes = (entity.get("coverArt") or {}).get("sources") or entity.get("images") or []
    if fuentes:
        extra.setdefault("portada", max(fuentes, key=lambda f: f.get("width") or 0).get("url"))
    if entity.get("type") == "playlist" and entity.get("subtitle"):
        extra.setdefault("creador", entity["subtitle"])
    if len(tracks) < 100:
        return entity.get("name") or "spotify", tracks, None
    if premium_needed:
        return entity.get("name"), tracks, ("Spotify solo dejó leer las primeras 100 canciones: su API exige que la cuenta "
                                            "que creó la app en developer.spotify.com tenga Spotify Premium activo.")
    if keys:
        return entity.get("name"), tracks, "Spotify solo dejó leer las primeras 100 canciones. Pulsa \"Iniciar sesión con Spotify\" para bajar la lista completa."
    return entity.get("name"), tracks, "Spotify solo dejó leer las primeras 100 canciones. Para bajar la lista completa, crea spotify.json (mira el README)."


def youtube_match(artist, title, seconds, log):
    """Busca la canción en YouTube y elige el resultado con la duración más parecida a la de Spotify."""
    opts = {"extract_flat": True, "quiet": True, "ignoreerrors": True, "socket_timeout": 30, "extractor_retries": 3, "logger": log}
    with yt_dlp.YoutubeDL(opts) as ydl:
        res = ydl.extract_info(f"ytsearch5:{artist} - {title} audio", download=False) or {}
    entries = [e for e in res.get("entries") or [] if e]
    if not entries:
        return None
    if seconds:
        close = [e for e in entries if e.get("duration") and abs(e["duration"] - seconds) <= 15]
        best = close[0] if close else min(entries, key=lambda e: abs((e.get("duration") or 0) - seconds))
    else:
        best = entries[0]
    return best["url"]


class SongLog:
    """Logger de yt-dlp que guarda el último error de una canción, para explicar en la página por qué faltó."""

    def __init__(self):
        self.last = None

    def debug(self, msg):
        pass

    def info(self, msg):
        pass

    def warning(self, msg):
        pass

    def error(self, msg):
        self.last = msg.removeprefix("ERROR: ")


def download_parallel(job, pending, work, fn, label, width):
    """Corre fn(prefijo, item, log) para cada (número, item), varias a la vez, y reintenta las que fallen.

    Devuelve las que faltaron como (número, item, motivo)."""
    job.update(total=len(pending), index=1, percent=None)
    finished = 0
    retry = False
    lock = threading.Lock()
    reasons = {}

    def one(args):
        nonlocal finished
        i, item = args
        prefix = f"{i:0{width}d} - "
        log = SongLog()
        with SLOTS:
            job["current"] = ("Reintento: " if retry else "") + label(item)
            try:
                fn(prefix, item, log)
            except Exception as e:  # noqa: BLE001  una canción que falla no detiene las demás
                log.last = str(e)
        ok = any(f.startswith(prefix) and f.endswith(".mp3") for f in os.listdir(work))
        reasons[i] = None if ok else log.last or "No se encontró en YouTube."
        with lock:
            finished += 1
            job["index"] = min(finished + 1, len(pending))
        return ok

    for attempt in range(1 + RETRY_ROUNDS):
        if attempt:  # casi siempre son bloqueos pasajeros de YouTube: se espera un poco y se vuelve a intentar
            retry = True
            job["current"] = f"Reintentando {len(pending)} canciones que fallaron…"
            time.sleep(RETRY_PAUSE)
        with ThreadPoolExecutor(WORKERS) as pool:
            results = list(pool.map(one, pending))
        pending = [p for p, ok in zip(pending, results) if not ok]
        if not pending:
            break
    return [(i, item, reasons[i]) for i, item in pending]


def song_downloader(work):
    """fn(prefijo, (artista, título, segundos), log): busca la canción en YouTube y la baja como MP3."""
    def one(prefix, track, log):
        artist, title, seconds = track
        video = youtube_match(artist, title, seconds, log)
        if not video:
            return
        # Las etiquetas del MP3 usan los datos de Spotify, no el título del video de YouTube.
        tags = f"{artist} ::: {title}".replace("%", "%%")
        pre = [{"key": "MetadataParser", "when": "pre_process",
                "actions": [(MetadataParserPP.Actions.INTERPRET, tags, r"(?P<artist>.+) ::: (?P<title>(?P<track>.+))")]}]
        with yt_dlp.YoutubeDL(ydl_opts(work, prefix + "%(artist)s - %(title)s.%(ext)s", log, pre)) as ydl:
            ydl.download([video])

    return one


def song_label(track):
    return f"{track[0]} - {track[1]}"


def prepare_spotify(job, url, work):
    name, tracks, warning = spotify_tracks(url)
    if warning:
        job["warning"] = warning
    return name, tracks, song_downloader(work), song_label


def prepare_songs(job, songs, work):
    """Canciones pegadas a mano ("Artista – Título"), sin pasar por Spotify. Sin duración, se usa el primer resultado."""
    return "Lista de canciones", songs, song_downloader(work), song_label


def parse_song(line):
    """"12. Artista – Título" → ("Artista", "Título", 0), o None si la línea no trae artista y título."""
    line = re.sub(r"^\s*\d+\s*[.)]\s+", "", line)  # numeración copiada de una lista: "12. ", "12) "
    parts = re.split(r"\s+[–—-]\s+", line, maxsplit=1)
    if len(parts) != 2 or not parts[0].strip() or not parts[1].strip():
        return None
    return parts[0].strip(), parts[1].strip(), 0


def parse_sources(text):
    """Texto pegado → [enlace o lista de canciones], en orden. Las canciones seguidas forman una sola lista.

    Devuelve (fuentes, número de enlaces, líneas no válidas). Se saltan las líneas vacías y las que empiezan con #."""
    sources, links, bad = [], 0, []
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if YOUTUBE_RE.match(line) or SPOTIFY_RE.match(line):
            sources.append(line)
            links += 1
            continue
        song = parse_song(line)
        if not song:
            bad.append(n)
        elif sources and isinstance(sources[-1], list):
            sources[-1].append(song)
        else:
            sources.append([song])
    return sources, links, bad


def prepare_youtube(job, url, work):
    with yt_dlp.YoutubeDL({"extract_flat": "in_playlist", "quiet": True, "ignoreerrors": True, "socket_timeout": 30}) as ydl:
        info = ydl.extract_info(url, download=False) or {}
    entries = [e for e in info.get("entries") or [info] if e]  # un video suelto no trae "entries"

    def one(prefix, entry, log):
        with yt_dlp.YoutubeDL(ydl_opts(work, prefix + "%(title)s.%(ext)s", log)) as ydl:
            ydl.download([entry.get("webpage_url") or entry["url"]])

    return info.get("title"), entries, one, lambda e: e.get("title") or e.get("url") or "?"


def windows_text(lines):
    """Texto para el Bloc de notas: BOM UTF-8 y saltos de línea de Windows."""
    return "\ufeff" + "\r\n".join(lines) + "\r\n"


def zip_layout(name, mp3s):
    """Ruta de cada MP3 dentro del ZIP, siempre en carpetas de 100: "VitC 001-100/001 - Artista - Título.mp3".

    Solo cuentan las canciones que sí se bajaron: se numeran seguido en el orden de la playlist (sin huecos por
    las que faltaron), así cada carpeta trae exactamente 100 menos la última. Devuelve [(archivo, carpeta, canción)]."""
    width = max(3, len(str(len(mp3s))))
    total = len(mp3s)
    layout = []
    for n, f in enumerate(mp3s, 1):  # mp3s viene ordenado por el número que tenía en la playlist
        start = (n - 1) // SPLIT_SIZE * SPLIT_SIZE + 1
        folder = f"{name} {start:0{width}d}-{min(start + SPLIT_SIZE - 1, total):0{width}d}"
        song = f"{n:0{width}d} - {safe_name(f[:-4].split(' - ', 1)[-1], 'Cancion')}"
        layout.append((f, folder, song))
    return layout


def download_and_zip(job, pending):
    """Baja las canciones pendientes y arma el ZIP con todos los MP3 que haya en la carpeta del trabajo."""
    work = job["dir"]
    missing = download_parallel(job, pending, work, job["_fn"], job["_label"], job["_width"])
    failed = [[i, job["_label"](item), reason] for i, item, reason in missing]
    job.update(_missing=missing, missing=len(missing), failed=failed)
    mp3s = sorted(f for f in os.listdir(work) if f.endswith(".mp3"))
    if not mp3s:
        if job.get("downloaded"):  # reintento después de bajar el ZIP y no se recuperó ninguna
            return job.update(status="done", zip=None, count=0)
        raise RuntimeError("No se pudo descargar ninguna canción. Revisa que la lista sea pública o actualiza yt-dlp (pip install -U 'yt-dlp[default]').")
    job["status"] = "zipping"
    if job.get("zip"):  # un reintento antes de bajar el ZIP lo rehace con las canciones recuperadas
        os.remove(job["zip"])
    name = job["_name"] + (" - recuperadas" if job.get("downloaded") else "")
    zpath = os.path.join(work, name + ".zip")
    layout = zip_layout(name, mp3s)
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_STORED) as z:  # el MP3 ya está comprimido
        for f, folder, song in layout:
            z.write(os.path.join(work, f), f"{folder}/{song}.mp3")
        # Una sola lista, "<nombre del ZIP>.txt": las que vienen, por carpeta, y al final las que no se pudieron bajar
        plural = lambda n: f"{n} {'canción' if n == 1 else 'canciones'}"
        lines = [f"{job['_title']}", f"{plural(len(layout))} en {len({f for _, f, _ in layout})} carpetas de {SPLIT_SIZE}"
                 + (f" · {plural(len(failed))} no se pudieron bajar" if failed else "")]
        prev = None
        for _, folder, song in layout:
            if folder != prev:
                lines += ["", f"== {folder} =="]
                prev = folder
            lines.append(song)
        if failed:
            lines += ["", f"== No se pudieron bajar ({len(failed)}) =="] + [song for _, song, _ in failed]
        z.writestr(name + ".txt", windows_text(lines))
    job.update(status="done", zip=zpath, filename=name + ".zip", count=len(mp3s))


def run_job(job, urls, zip_name=""):
    """Lee cada enlace (o lista de canciones pegada) y junta todas sus canciones en un solo ZIP, en orden: las del
    segundo van después de las del primero, así una playlist partida en listas de 100 vuelve a quedar entera.
    zip_name (opcional) da nombre al ZIP, a sus carpetas y a la lista; si no, se usa el nombre del primero."""
    work = tempfile.mkdtemp(prefix="pl2mp3-")
    job["dir"] = work
    try:
        title, items, fns, labels, warnings = None, [], [], [], []
        for k, url in enumerate(urls):
            if len(urls) > 1:
                job["current"] = f"Leyendo el enlace {k + 1} de {len(urls)}…"
            if isinstance(url, list):
                prepare = prepare_songs
            else:
                prepare = prepare_spotify if SPOTIFY_RE.match(url) else prepare_youtube
            part_title, part_items, fn, label = prepare(job, url, work)
            title = title or part_title
            items += [(k, item) for item in part_items]
            fns.append(fn)
            labels.append(label)
            warning = job.pop("warning", None)
            if warning:
                warnings.append(k)
        if len(urls) == 1 and warnings:
            job["warning"] = warning + " También puedes partirla en listas de 100 o menos y pegar cada enlace en su propia línea."
        elif warnings:
            which = f"El enlace {warnings[0] + 1} llegó" if len(warnings) == 1 else f"Los enlaces {', '.join(str(k + 1) for k in warnings)} llegaron"
            job["warning"] = (f"{which} a 100 canciones, el máximo que Spotify deja leer. "
                              f"{'Si esa lista' if len(warnings) == 1 else 'Si alguna de esas listas'} tenía más, "
                              "las de después de la 100 no se bajaron: pártela en listas de 100 o menos.")
        # Se guarda lo necesario para el botón "Reintentar las que faltaron"
        title = zip_name.strip() or title
        job.update(_name=safe_name(title, "playlist"), _title=(title or "").strip() or "playlist",
                   _fn=lambda prefix, it, log: fns[it[0]](prefix, it[1], log), _label=lambda it: labels[it[0]](it[1]),
                   _width=len(str(len(items))))
        download_and_zip(job, list(enumerate(items, 1)))
    except Exception as e:  # noqa: BLE001
        job.update(status="error", error=str(e))


def retry_job(job):
    try:
        download_and_zip(job, [(i, item) for i, item, _ in job["_missing"]])
    except Exception as e:  # noqa: BLE001
        job.update(status="error", error=str(e))


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=HERE, **kw)

    def send_json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        return json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")

    def solo_aqui(self):
        """En un servidor (con MOTOR_CLAVES o MOTOR_ABIERTO) la página clásica y su API solo se usan desde el propio equipo:
        desde internet solo se atiende la API de Liquid. Devuelve True si hay que cortar."""
        if not (liquid_motor.CFG.claves or liquid_motor.CFG.abierto) or liquid_motor.es_local(self):
            return False
        self.send_error(403, "Solo la API de Liquid (/api/liquid) se puede usar desde internet.")
        return True

    def do_OPTIONS(self):
        if not liquid_motor.atender(self):
            self.send_error(404)

    def do_DELETE(self):
        if not liquid_motor.atender(self):
            self.send_error(404)

    def do_HEAD(self):
        if liquid_motor.atender(self):
            return
        if self.solo_aqui():
            return
        super().do_HEAD()

    def do_POST(self):
        if liquid_motor.atender(self) or self.solo_aqui():
            return
        if self.path == "/api/spotify/keys":  # el usuario pega sus claves en la página, sin editar archivos
            data = self.read_json()
            error = save_spotify_keys(str(data.get("client_id") or ""), str(data.get("client_secret") or ""))
            return self.send_json({"error": error}, 400) if error else self.send_json({"ok": True})
        if self.path == "/api/spotify/logout":
            if os.path.exists(TOKEN_FILE):
                os.remove(TOKEN_FILE)
            return self.send_json({"ok": True})
        m = re.match(r"^/api/retry/(\w+)$", self.path)
        if m:
            job = JOBS.get(m.group(1))
            if not job or job["status"] != "done" or not job.get("_missing"):
                return self.send_json({"error": "No hay canciones que reintentar."}, 400)
            job.update(status="working", current=None)
            threading.Thread(target=retry_job, args=(job,), daemon=True).start()
            return self.send_json({"id": m.group(1)})
        if self.path != "/api/start":
            return self.send_error(404)
        data = self.read_json()
        # Uno por línea: enlaces de YouTube o Spotify, o canciones "Artista – Título"
        urls, links, bad = parse_sources(str(data.get("url") or ""))
        if not urls and not bad:
            return self.send_json({"error": "Pega un enlace de YouTube o de Spotify, o canciones con el formato Artista – Título."}, 400)
        if links > MAX_LINKS:
            return self.send_json({"error": f"Pega como máximo {MAX_LINKS} enlaces a la vez."}, 400)
        songs = sum(len(u) for u in urls if isinstance(u, list))
        if songs > MAX_SONGS:
            return self.send_json({"error": f"Pega como máximo {MAX_SONGS} canciones a la vez."}, 400)
        if bad:
            shown = ", ".join(map(str, bad[:10])) + ("…" if len(bad) > 10 else "")
            return self.send_json({"error": f"No entendí la línea {shown}. Cada línea debe ser un enlace de YouTube o de "
                                            "Spotify, o una canción con el formato Artista – Título."}, 400)
        job_id = uuid.uuid4().hex
        JOBS[job_id] = {"status": "working", "current": None, "index": None, "total": None, "percent": None}
        zip_name = str(data.get("name") or "")[:80]
        threading.Thread(target=run_job, args=(JOBS[job_id], urls, zip_name), daemon=True).start()
        self.send_json({"id": job_id})

    def redirect(self, location):
        self.send_response(302)
        self.send_header("Location", location)
        self.end_headers()

    def spotify_login(self, params=None):
        if (liquid_motor.CFG.claves or liquid_motor.CFG.abierto) and not liquid_motor.es_local(self):
            # Desde internet, iniciar sesión con Spotify pide la clave del motor: /api/spotify/login?clave=...
            clave = (params or {}).get("clave", [""])[0]
            if not any(clave and liquid_motor.hmac.compare_digest(clave.encode(), c.encode()) for c in liquid_motor.CFG.claves):
                return self.send_error(403, "Falta la clave del motor.")
        keys = spotify_keys()
        if not keys:
            return self.redirect("/?spotify=nokeys")
        state = uuid.uuid4().hex
        LOGIN_STATES.add(state)
        query = urllib.parse.urlencode({"client_id": keys[0], "response_type": "code", "redirect_uri": REDIRECT_URI,
                                        "scope": "playlist-read-private playlist-read-collaborative", "state": state,
                                        "show_dialog": "true"})  # deja elegir cuenta en "Cambiar de cuenta"
        self.redirect("https://accounts.spotify.com/authorize?" + query)

    def spotify_callback(self, params):
        """Spotify regresa aquí (al Redirect URI) después de que el usuario inicia sesión."""
        state = params.get("state", [""])[0]
        remoto = (liquid_motor.CFG.claves or liquid_motor.CFG.abierto) and not liquid_motor.es_local(self)
        if state not in LOGIN_STATES or "code" not in params:
            return self.send_error(400, "Spotify no completó el inicio de sesión.") if remoto else self.redirect("/?spotify=error")
        LOGIN_STATES.discard(state)
        try:
            res = spotify_token_request({"grant_type": "authorization_code", "code": params["code"][0],
                                         "redirect_uri": REDIRECT_URI}, *spotify_keys())
            save_refresh_token(res["refresh_token"])
        except (urllib.error.HTTPError, KeyError, TypeError):
            return self.send_error(400, "Spotify rechazó el inicio de sesión.") if remoto else self.redirect("/?spotify=error")
        if remoto:  # en el servidor no hay página clásica: basta con avisar
            body = "Listo: el motor ya puede leer tus playlists de Spotify. Puedes cerrar esta pestaña.".encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.redirect("/?spotify=ok")

    def do_GET(self):
        if liquid_motor.atender(self):
            return
        url = urllib.parse.urlsplit(self.path)
        params = urllib.parse.parse_qs(url.query)
        if url.path == "/" and ("code" in params or "error" in params):
            return self.spotify_callback(params)
        if url.path == "/api/spotify/login":
            return self.spotify_login(params)
        if self.solo_aqui():
            return
        if url.path == "/api/spotify/session":
            return self.send_json({"keys": bool(spotify_keys()), "logged": os.path.exists(TOKEN_FILE), "redirect": REDIRECT_URI})
        m = re.match(r"^/api/(status|download)/(\w+)$", self.path)
        if not m:
            return super().do_GET()
        job = JOBS.get(m.group(2))
        if not job:
            return self.send_json({"error": "Trabajo no encontrado."}, 404)
        if m.group(1) == "status":
            public = {k: v for k, v in job.items() if k not in ("dir", "zip") and not k.startswith("_")}
            return self.send_json({**public, "ready": bool(job.get("zip"))})
        if job["status"] != "done":
            return self.send_json({"error": "Aún no está listo."}, 409)
        if not job.get("zip"):
            return self.send_json({"error": "Ese ZIP ya se descargó."}, 410)
        self.send_response(200)
        self.send_header("Content-Type", "application/zip")
        self.send_header("Content-Length", str(os.path.getsize(job["zip"])))
        self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{urllib.parse.quote(job['filename'])}")
        self.end_headers()
        with open(job["zip"], "rb") as f:
            shutil.copyfileobj(f, self.wfile)
        if job.get("_missing"):  # se guarda el trabajo para poder reintentar las que faltaron, pero sin lo ya bajado
            for f in os.listdir(job["dir"]):
                try:
                    os.remove(os.path.join(job["dir"], f))
                except OSError:
                    pass
            job.update(downloaded=True, zip=None)
        else:
            shutil.rmtree(job["dir"], ignore_errors=True)
            JOBS.pop(m.group(2), None)


liquid_motor.iniciar(sys.modules[__name__], HERE)

if __name__ == "__main__":
    print(f"Abre http://127.0.0.1:{PORT}")
    if liquid_motor.CFG.claves:
        print(f"Motor de Liquid {liquid_motor.VERSION}: API en /api/liquid con {len(liquid_motor.CFG.claves)} clave(s).")
    if liquid_motor.CFG.abierto:
        print(f"Motor de Liquid {liquid_motor.VERSION}: abierto, cualquiera puede copiar sin clave (hasta {liquid_motor.CFG.max_libres} copias a la vez).")
    elif not liquid_motor.CFG.claves:
        print(f"Motor de Liquid {liquid_motor.VERSION}: sin MOTOR_CLAVES, solo atiende a este equipo.")
    ThreadingHTTPServer((os.environ.get("MOTOR_HOST", "0.0.0.0"), PORT), Handler).serve_forever()
