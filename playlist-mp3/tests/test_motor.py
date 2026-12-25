"""Pruebas del motor de Liquid sin internet: YouTube, Deezer y Spotify van simulados; el audio lo genera ffmpeg.

    cd playlist-mp3 && python -m unittest discover -s tests -v
"""
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
import zipfile
import zlib

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(AQUI))

DATOS = tempfile.mkdtemp(prefix="motor-pruebas-")
CLAVE = "clave-de-prueba-1234567890"
OTRA = "otra-clave-de-prueba-0987654321"
os.environ.update(MOTOR_DATOS=DATOS, MOTOR_CLAVES=f"{CLAVE},{OTRA},corta", MOTOR_PAUSA="0", MOTOR_REINTENTOS="1",
                  MOTOR_ORIGENES="https://lukoffmon.github.io", MOTOR_HILOS="3", MOTOR_FORMATOS="m4a,opus,mp3,flac")

import server  # noqa: E402
import liquid_motor as lm  # noqa: E402

CODECS = {"m4a": ["-c:a", "aac", "-b:a", "96k"], "opus": ["-c:a", "libopus", "-b:a", "64k"],
          "mp3": ["-c:a", "libmp3lame", "-b:a", "128k"], "flac": ["-c:a", "flac"]}
FALLAN = set()  # títulos que el YouTube simulado no deja bajar
INTENTOS = {}


def falso_bajar(video_id, carpeta, base, fmt, log):
    INTENTOS[video_id] = INTENTOS.get(video_id, 0) + 1
    if video_id in FALLAN:
        log.error("ERROR: [youtube] x: Sign in to confirm you’re not a bot")
        return None
    ruta = os.path.join(carpeta, f"{base}.{lm.FORMATOS[fmt]['ext']}")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3",
                    *CODECS[fmt], ruta], check=True, stdin=subprocess.DEVNULL)
    return ruta


def falso_buscar(artista, titulo, segundos, log):
    if titulo == "No Existe":
        return None
    return {"id": "v" + lm.normal(titulo).replace(" ", "")[:10], "segundos": 3, "titulo": titulo, "canal": artista + " - Topic"}


def falso_deezer(artista, titulo, segundos, isrc=None):
    if titulo == "Sin Datos":
        return {}
    return {"album": f"Disco de {artista}", "genero": "Pop", "anio": "2019", "pista": 4, "isrc": "USABC1900001"}


server.Handler.log_message = lambda *a: None  # sin una línea por petición
BUSCAR_REAL = lm.buscar_youtube
lm.bajar_audio = falso_bajar
lm.buscar_youtube = falso_buscar
lm.deezer_datos = falso_deezer
lm.http_bytes = lambda url, **kw: None  # sin portada de internet: se prueba la miniatura aparte
PORTADA = None


def portada_falsa():
    global PORTADA
    if PORTADA is None:
        tmp = os.path.join(DATOS, "p.jpg")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red:s=64x64", "-frames:v", "1", tmp],
                       check=True, stdin=subprocess.DEVNULL)
        with open(tmp, "rb") as f:
            PORTADA = f.read()
    return PORTADA


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.url = f"http://127.0.0.1:{cls.httpd.server_address[1]}"
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()

    def pedir(self, ruta, metodo="GET", datos=None, clave=CLAVE, cabeceras=None):
        h = dict(cabeceras or {})
        if clave:
            h["Authorization"] = "Bearer " + clave
        cuerpo = None
        if datos is not None:
            cuerpo = json.dumps(datos).encode()
            h["Content-Type"] = "application/json"
        req = urllib.request.Request(self.url + ruta, data=cuerpo, method=metodo, headers=h)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, dict(r.headers), r.read()
        except urllib.error.HTTPError as e:
            return e.code, dict(e.headers), e.read()

    def js(self, *a, **kw):
        code, h, b = self.pedir(*a, **kw)
        return code, json.loads(b or b"{}")

    def esperar(self, tid, clave=CLAVE, limite=60):
        fin = time.time() + limite
        while time.time() < fin:
            _, e = self.js(f"/api/liquid/trabajos/{tid}", clave=clave)
            if e.get("estado") in lm.TERMINADOS:
                return e
            time.sleep(0.2)
        self.fail("La copia no terminó a tiempo")

    def copia(self, texto, formato="m4a", nombre=""):
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": texto, "formato": formato, "nombre": nombre})
        self.assertEqual(code, 201, r)
        return r["id"]


class Seguridad(Base):
    def test_salud_sin_clave(self):
        code, r = self.js("/api/liquid/salud", clave=None)
        self.assertEqual(code, 200)
        self.assertTrue(r["ok"])
        self.assertTrue(r["clave"])
        self.assertFalse(r["autorizado"])
        self.assertIn("flac", r["formatos"])

    def test_sin_clave_o_mala(self):
        for clave in (None, "mala", "corta"):  # «corta» está en MOTOR_CLAVES pero no llega a 16 letras: no vale
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "A - B"}, clave=clave)
            self.assertEqual(code, 401, clave)
            self.assertEqual(r["tipo"], "clave")

    def test_cors(self):
        code, h, _ = self.pedir("/api/liquid/salud", "OPTIONS", clave=None, cabeceras={"Origin": "https://lukoffmon.github.io"})
        self.assertEqual(code, 204)
        self.assertEqual(h.get("Access-Control-Allow-Origin"), "https://lukoffmon.github.io")
        self.assertIn("Authorization", h.get("Access-Control-Allow-Headers", ""))
        self.assertEqual(h.get("Access-Control-Allow-Private-Network"), "true")
        _, h, _ = self.pedir("/api/liquid/salud", clave=None, cabeceras={"Origin": "https://malo.example"})
        self.assertNotIn("Access-Control-Allow-Origin", h)
        _, h, _ = self.pedir("/api/liquid/salud", clave=None, cabeceras={"Origin": "http://localhost:4173"})
        self.assertEqual(h.get("Access-Control-Allow-Origin"), "http://localhost:4173")

    def test_pagina_clasica_cerrada_desde_internet(self):
        # Por un túnel o proxy, aunque llegue desde 127.0.0.1, no cuenta como «este equipo»
        code, _, _ = self.pedir("/api/start", "POST", {"url": "A - B"}, clave=None, cabeceras={"Cf-Connecting-Ip": "8.8.8.8"})
        self.assertEqual(code, 403)
        code, _, _ = self.pedir("/", clave=None, cabeceras={"X-Forwarded-For": "8.8.8.8"})
        self.assertEqual(code, 403)
        code, _, _ = self.pedir("/api/spotify/login", clave=None, cabeceras={"X-Forwarded-For": "8.8.8.8"})
        self.assertEqual(code, 403)
        code, _, _ = self.pedir("/", clave=None, cabeceras={"Tailscale-Funnel-Request": "?1"})  # Tailscale Funnel
        self.assertEqual(code, 403)
        code, _, _ = self.pedir("/", clave=None)  # desde el propio equipo sigue funcionando
        self.assertEqual(code, 200)

    def test_entradas_malas(self):
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": ""})
        self.assertEqual((code, r["tipo"]), (400, "vacio"))
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "hola que tal"})
        self.assertEqual((code, r["tipo"]), (400, "linea"))
        # Un formato que no existe no falla: la copia va en M4A
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "A - B", "formato": "wav"})
        self.assertEqual(code, 201)
        self.assertEqual(self.esperar(r["id"])["formato"], "m4a")
        code, r = self.js("/api/liquid/trabajos/" + "0" * 32)
        self.assertEqual((code, r["tipo"]), (404, "caducado"))


class Abierto(Base):
    """MOTOR_ABIERTO=1: se copia sin clave, con una contraseña al azar por dispositivo."""
    A, B = "libre-" + "a" * 32, "libre-" + "b" * 32

    def setUp(self):
        lm.CFG.abierto = True

    def tearDown(self):
        lm.CFG.abierto = False

    def test_salud_lo_dice(self):
        _, r = self.js("/api/liquid/salud", clave=self.A)
        self.assertTrue(r["abierto"] and r["autorizado"])
        _, r = self.js("/api/liquid/salud", clave=None)
        self.assertFalse(r["autorizado"])
        lm.CFG.abierto = False
        _, r = self.js("/api/liquid/salud", clave=self.A)
        self.assertFalse(r["abierto"] or r["autorizado"])

    def test_cada_dispositivo_ve_lo_suyo(self):
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Libre - Uno"}, clave=self.A,
                          cabeceras={"Tailscale-Funnel-Request": "?1"})
        self.assertEqual(code, 201)
        tid = r["id"]
        self.assertEqual(self.esperar(tid, clave=self.A)["estado"], "listo")
        self.assertIn(tid, [t["id"] for t in self.js("/api/liquid/trabajos", clave=self.A)[1]["trabajos"]])
        for otra in (self.B, CLAVE):
            self.assertNotIn(tid, [t["id"] for t in self.js("/api/liquid/trabajos", clave=otra)[1]["trabajos"]])
            self.assertEqual(self.js(f"/api/liquid/trabajos/{tid}", "DELETE", clave=otra)[0], 403)
        self.assertEqual(self.js(f"/api/liquid/trabajos/{tid}", "DELETE", clave=self.A)[0], 200)

    def test_sin_contrasena_o_corta(self):
        for clave in (None, "corta", "x" * 201):
            self.assertEqual(self.js("/api/liquid/trabajos", "POST", {"texto": "A - B"}, clave=clave)[0], 401)

    def test_cupo_de_todos(self):
        bloqueo, original, antes = threading.Event(), lm.bajar_audio, lm.CFG.max_libres

        def lento(*a):
            bloqueo.wait(10)
            return original(*a)
        lm.bajar_audio, lm.CFG.max_libres = lento, 1
        ids = []
        try:
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Libre - Lento"}, clave=self.A)
            self.assertEqual(code, 201)
            ids.append((r["id"], self.A))
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Libre - Lento"}, clave=self.B)
            self.assertEqual((code, r["tipo"]), (429, "ocupado"))
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Libre - Lento"})  # con clave no cuenta
            self.assertEqual(code, 201)
            ids.append((r["id"], CLAVE))
        finally:
            bloqueo.set()
            lm.bajar_audio, lm.CFG.max_libres = original, antes
        for tid, clave in ids:
            self.esperar(tid, clave=clave)

    def test_pagina_clasica_cerrada_aunque_no_haya_claves(self):
        claves, lm.CFG.claves = lm.CFG.claves, []
        try:
            for ruta in ("/", "/api/spotify/login"):
                self.assertEqual(self.pedir(ruta, clave=self.A, cabeceras={"X-Forwarded-For": "8.8.8.8"})[0], 403)
        finally:
            lm.CFG.claves = claves


class Copia(Base):
    def test_copia_completa_m4a(self):
        FALLAN.add("vfalla")
        try:
            tid = self.copia("Shakira – Hips Don't Lie\nBad Bunny - Tití Me Preguntó\nAlguien - Falla\nNadie - No Existe\n"
                             "Shakira – Hips Don't Lie\nAnon - Sin Datos", nombre="Mi Fiesta")
            e = self.esperar(tid)
        finally:
            FALLAN.discard("vfalla")
        self.assertEqual(e["estado"], "listo", e)
        self.assertEqual(e["total"], 5)  # la repetida se quita
        self.assertEqual(e["listas"], 3)
        self.assertEqual(e["faltan"], 2)
        self.assertEqual(e["playlist"]["nombre"], "Mi Fiesta")
        self.assertEqual(e["orden"], [1, 2, 3, 4, 5])
        motivos = {f["titulo"]: f["motivo"] for f in e["fallidas"]}
        self.assertIn("frenó", motivos["Falla"])
        self.assertIn("No se encontró", motivos["No Existe"])
        self.assertEqual(INTENTOS["vfalla"], 2)  # una vuelta extra (MOTOR_REINTENTOS=1)
        # Canciones nuevas desde un número de secuencia (Liquid las va pidiendo)
        self.assertEqual(len(e["canciones"]), 3)
        ultimo = max(c["seq"] for c in e["canciones"])
        _, e2 = self.js(f"/api/liquid/trabajos/{tid}?desde={ultimo}")
        self.assertEqual(e2["canciones"], [])
        c1 = next(c for c in e["canciones"] if c["n"] == 1)
        self.assertEqual((c1["artista"], c1["titulo"], c1["genero"], c1["album"], c1["anio"]),
                         ("Shakira", "Hips Don't Lie", "Pop", "Disco de Shakira", "2019"))
        self.assertEqual(c1["ext"], "m4a")
        self.assertEqual(c1["segundos"], 3)
        c6 = next(c for c in e["canciones"] if c["titulo"] == "Sin Datos")
        self.assertIsNone(c6["genero"])

        # La canción, entera y por trozos (Range)
        code, h, audio = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/1")
        self.assertEqual(code, 200)
        self.assertEqual(h["Content-Type"], "audio/mp4")
        self.assertEqual(len(audio), c1["bytes"])
        code, h, trozo = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/1", cabeceras={"Range": "bytes=100-199"})
        self.assertEqual(code, 206)
        self.assertEqual(trozo, audio[100:200])
        self.assertEqual(h["Content-Range"], f"bytes 100-199/{len(audio)}")
        code, _, _ = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/1", cabeceras={"Range": f"bytes={len(audio) + 5}-"})
        self.assertEqual(code, 416)
        code, _, _ = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/3")  # la que falló
        self.assertEqual(code, 404)
        # Con el enlace de descarga de la copia no hace falta la clave (gestor de descargas del teléfono)…
        code, _, sin_clave = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/1?t={e['descarga']}", clave=None)
        self.assertEqual((code, sin_clave), (200, audio))
        # …pero solo para bajar archivos de esa copia
        for ruta in (f"/api/liquid/trabajos/{tid}/cancion/1?t=malo", f"/api/liquid/trabajos/{tid}?t={e['descarga']}",
                     f"/api/liquid/trabajos?t={e['descarga']}"):
            code, _, _ = self.pedir(ruta, clave=None)
            self.assertEqual(code, 401, ruta)

        # Los datos van dentro del archivo
        from mutagen.mp4 import MP4
        tmp = os.path.join(DATOS, "x.m4a")
        with open(tmp, "wb") as f:
            f.write(audio)
        tags = MP4(tmp).tags
        self.assertEqual(tags["\xa9nam"], ["Hips Don't Lie"])
        self.assertEqual(tags["\xa9gen"], ["Pop"])
        self.assertEqual(tags["\xa9day"], ["2019"])
        self.assertEqual(tags["trkn"], [(4, 0)])
        self.assertEqual(bytes(tags["----:com.liquid:id"][0]).decode(), c1["id"])

        # El paquete: un ZIP con liquid.json, CRC y carpetas
        self.assertEqual(len(e["partes"]), 1)
        self.assertEqual(e["partes"][0]["nombre"], "Mi Fiesta.zip")
        code, h, zbytes = self.pedir(f"/api/liquid/trabajos/{tid}/parte/1")
        self.assertEqual(code, 200)
        self.assertIn("Mi%20Fiesta.zip", h["Content-Disposition"])
        z = zipfile.ZipFile(io.BytesIO(zbytes))
        man = json.loads(z.read("liquid.json"))
        self.assertEqual((man["formato"], man["version"]), ("liquid-paquete", 1))
        self.assertEqual(man["parte"], {"n": 1, "de": 1, "canciones": 3})
        self.assertEqual(man["playlist"]["total"], 5)
        self.assertEqual([c["n"] for c in man["canciones"]], [1, 2, 5])
        self.assertEqual({f["titulo"] for f in man["faltan"]}, {"Falla", "No Existe"})
        for c in man["canciones"]:
            datos = z.read(c["archivo"])
            self.assertEqual(f"{zlib.crc32(datos):08x}", c["crc32"])
            self.assertEqual(len(datos), c["bytes"])
            self.assertTrue(c["archivo"].startswith("Mi Fiesta 001-005/"))
        self.assertIn("Mi Fiesta 001-005/001 - Shakira - Hips Don't Lie.m4a", z.namelist())
        self.assertTrue(all(i.compress_type == zipfile.ZIP_STORED for i in z.infolist()))
        self.assertIn("Mi Fiesta.txt", z.namelist())

        # Reintentar las que faltaron: la que se recupera entra y el paquete se rehace
        code, _ = self.js(f"/api/liquid/trabajos/{tid}/reintentar", "POST")
        self.assertEqual(code, 200)
        e = self.esperar(tid)
        self.assertEqual((e["estado"], e["listas"], e["faltan"]), ("listo", 4, 1))
        self.assertEqual([c["titulo"] for c in e["canciones"] if c["seq"] > ultimo], ["Falla"])
        _, _, zbytes = self.pedir(f"/api/liquid/trabajos/{tid}/parte/1")
        man = json.loads(zipfile.ZipFile(io.BytesIO(zbytes)).read("liquid.json"))
        self.assertEqual([c["n"] for c in man["canciones"]], [1, 2, 3, 5])

        # Otra clave puede leer la copia (otro dispositivo, otro amigo) pero no borrarla
        code, _ = self.js(f"/api/liquid/trabajos/{tid}", clave=OTRA)
        self.assertEqual(code, 200)
        code, _ = self.js(f"/api/liquid/trabajos/{tid}", "DELETE", clave=OTRA)
        self.assertEqual(code, 403)
        code, r = self.js("/api/liquid/trabajos")
        self.assertIn(tid, [t["id"] for t in r["trabajos"]])
        code, _ = self.js(f"/api/liquid/trabajos/{tid}", "DELETE")
        self.assertEqual(code, 200)
        self.assertFalse(os.path.exists(os.path.join(DATOS, "trabajos", tid)))
        code, _ = self.js(f"/api/liquid/trabajos/{tid}")
        self.assertEqual(code, 404)

    def test_partes_por_cantidad(self):
        antes = lm.CFG.parte_canciones
        lm.CFG.parte_canciones = 2
        try:
            tid = self.copia("\n".join(f"Artista {i} - Tema {i}" for i in range(1, 6)), formato="mp3", nombre="Larga")
            e = self.esperar(tid)
        finally:
            lm.CFG.parte_canciones = antes
        self.assertEqual([p["canciones"] for p in e["partes"]], [2, 2, 1])
        self.assertEqual(e["partes"][1]["nombre"], "Larga - parte 02 de 03.zip")
        vistos = []
        for k in (1, 2, 3):
            _, _, zb = self.pedir(f"/api/liquid/trabajos/{tid}/parte/{k}")
            man = json.loads(zipfile.ZipFile(io.BytesIO(zb)).read("liquid.json"))
            self.assertEqual(man["parte"]["de"], 3)
            self.assertEqual("faltan" in man, k == 3)
            vistos += [c["n"] for c in man["canciones"]]
        self.assertEqual(vistos, [1, 2, 3, 4, 5])
        _, _, zb = self.pedir(f"/api/liquid/trabajos/{tid}/parte/2")
        self.assertIn("Larga 003-004/003 - Artista 3 - Tema 3.mp3", zipfile.ZipFile(io.BytesIO(zb)).namelist())
        code, _, _ = self.pedir(f"/api/liquid/trabajos/{tid}/parte/9")
        self.assertEqual(code, 404)

    def test_tandas(self):
        """Una lista larga se baja por tandas: cada copia trae su trozo, numerado como en la lista completa."""
        texto = "\n".join(f"Artista {i} - Tema {i}" for i in range(1, 8))
        vistos, desde = [], 0
        while desde is not None:
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": texto, "formato": "m4a", "desde": desde, "tanda": 3})
            self.assertEqual(code, 201, r)
            e = self.esperar(r["id"])
            self.assertEqual(e["estado"], "listo")
            self.assertEqual(e["lista_total"], 7)
            self.assertEqual(e["desde"], desde)
            vistos += e["orden"]
            desde = e["siguiente"]
        self.assertEqual(vistos, list(range(1, 8)))
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": texto, "desde": 99, "tanda": 3})
        self.assertEqual(code, 201)
        self.assertEqual(self.esperar(r["id"])["estado"], "error")
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": texto, "tanda": "mucho"})
        self.assertEqual(code, 400)
        _, s = self.js("/api/liquid/salud")
        self.assertTrue(s["tandas"])

    def test_saltar_las_que_ya_tiene(self):
        """Con revisar, el motor espera a que Liquid diga cuáles ya tiene y solo baja el resto."""
        texto = "\n".join(f"Artista {i} - Tema {i}" for i in range(1, 5))
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": texto, "formato": "m4a", "revisar": True})
        self.assertEqual(code, 201, r)
        tid = r["id"]
        fin = time.time() + 20
        while time.time() < fin:
            _, e = self.js(f"/api/liquid/trabajos/{tid}")
            if e["estado"] == "revisando":
                break
            time.sleep(0.1)
        self.assertEqual([x["titulo"] for x in e["lista"]], ["Tema 1", "Tema 2", "Tema 3", "Tema 4"])
        code, r = self.js(f"/api/liquid/trabajos/{tid}/saltar", "POST", {"ns": [1, 3]})
        self.assertEqual((code, r["ya_tenia"]), (200, 2))
        e = self.esperar(tid)
        self.assertEqual((e["estado"], e["listas"], e["ya_tenia"], e["faltan"]), ("listo", 2, 2, 0))
        self.assertEqual(sorted(c["n"] for c in e["canciones"]), [2, 4])
        # Si ya las tenía todas, la copia termina bien sin bajar nada
        code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Artista 1 - Tema 1", "revisar": True})
        tid = r["id"]
        while self.js(f"/api/liquid/trabajos/{tid}")[1]["estado"] != "revisando":
            time.sleep(0.1)
        self.js(f"/api/liquid/trabajos/{tid}/saltar", "POST", {"ns": [1]})
        e = self.esperar(tid)
        self.assertEqual((e["estado"], e["listas"], e["ya_tenia"]), ("listo", 0, 1))

    def test_solo_m4a_de_serie(self):
        """Sin MOTOR_FORMATOS, cualquier formato pedido se copia en M4A."""
        antes = lm.CFG.formatos
        lm.CFG.formatos = {"m4a"}
        try:
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Artista 1 - Tema 1", "formato": "flac"})
            self.assertEqual(code, 201, r)
            self.assertEqual(self.esperar(r["id"])["formato"], "m4a")
            _, s = self.js("/api/liquid/salud")
            self.assertEqual(s["formatos"], ["m4a"])
        finally:
            lm.CFG.formatos = antes

    def test_partes_por_peso(self):
        t = lm.Trabajo(formato="m4a", canciones=[{"n": i, "estado": "ok", "bytes": 120 * 2 ** 20} for i in range(1, 6)])
        partes = t.planear_partes(t.canciones)
        self.assertEqual([p["canciones"] for p in partes], [[1, 2], [3, 4], [5]])  # 250 MB por parte

    def test_formatos_con_etiquetas(self):
        from mutagen import File as MFile
        for fmt in ("mp3", "flac", "opus"):
            tid = self.copia(f"Rosalía - Despechá {fmt}", formato=fmt)
            e = self.esperar(tid)
            self.assertEqual(e["estado"], "listo", e)
            c = e["canciones"][0]
            _, h, audio = self.pedir(f"/api/liquid/trabajos/{tid}/cancion/{c['n']}")
            self.assertEqual(h["Content-Type"], lm.FORMATOS[fmt]["mime"])
            tmp = os.path.join(DATOS, "t." + lm.FORMATOS[fmt]["ext"])
            with open(tmp, "wb") as f:
                f.write(audio)
            a = MFile(tmp, easy=True)
            self.assertEqual(a["title"], [f"Despechá {fmt}"], fmt)
            self.assertEqual(a["genre"], ["Pop"], fmt)

    def test_limite_de_copias_en_marcha(self):
        bloqueo = threading.Event()
        original = lm.bajar_audio

        def lento(*a):
            bloqueo.wait(10)
            return original(*a)
        lm.bajar_audio = lento
        try:
            ids = [self.copia(f"Lento - Tema {i}") for i in range(lm.CFG.max_activos)]
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "Lento - Otro"})
            self.assertEqual((code, r["tipo"]), (429, "ocupado"))
            code, _ = self.js("/api/liquid/trabajos", "POST", {"texto": "Lento - Otro"}, clave=OTRA)  # cada clave tiene su cupo
            self.assertEqual(code, 201)
        finally:
            bloqueo.set()
            lm.bajar_audio = original
        for tid in ids:
            self.esperar(tid)

    def test_sin_espacio(self):
        antes = lm.CFG.libre_gb
        lm.CFG.libre_gb = 10 ** 9
        try:
            code, r = self.js("/api/liquid/trabajos", "POST", {"texto": "A - B"})
        finally:
            lm.CFG.libre_gb = antes
        self.assertEqual((code, r["tipo"]), (507, "espacio"))

    def test_todo_bloqueado(self):
        FALLAN.add("vtodomal")
        try:
            e = self.esperar(self.copia("X - Todo Mal"))
        finally:
            FALLAN.discard("vtodomal")
        self.assertEqual((e["estado"], e["error_tipo"]), ("error", "bloqueo"))


class Reinicio(Base):
    def test_sigue_donde_iba(self):
        """El servidor se apagó con una copia a medias: al volver, no baja otra vez lo que ya tenía."""
        tid = self.copia("Uno - Primera\nDos - Segunda")
        e = self.esperar(tid)
        self.assertEqual(e["listas"], 2)
        t = lm.TRABAJOS.pop(tid)
        t.canciones[1].update(estado="pendiente", seq=None)
        t.estado = "bajando"
        t.guardar()
        antes = dict(INTENTOS)
        lm.iniciar(server, os.path.dirname(AQUI))
        e = self.esperar(tid)
        self.assertEqual((e["estado"], e["listas"]), ("listo", 2))
        primera = lm.TRABAJOS[tid].canciones[0]["yt"]
        self.assertEqual(INTENTOS.get(primera), antes.get(primera))  # la primera no se volvió a bajar
        segunda = lm.TRABAJOS[tid].canciones[1]["yt"]
        self.assertEqual(INTENTOS.get(segunda), antes.get(segunda))  # la segunda tampoco: su archivo seguía ahí


class Piezas(unittest.TestCase):
    def test_titulos_de_youtube(self):
        p = lm.partir_titulo_youtube
        self.assertEqual(p("Bad Bunny - Tití Me Preguntó (Video Oficial)", "Bad Bunny"), ("Bad Bunny", "Tití Me Preguntó"))
        self.assertEqual(p("Blinding Lights", "The Weeknd - Topic"), ("The Weeknd", "Blinding Lights"))
        self.assertEqual(p("Daft Punk – Get Lucky [Official Audio]", "DaftPunkVEVO"), ("Daft Punk", "Get Lucky"))
        self.assertEqual(p("Song (Remastered 2011)", "Queen Official"), ("Queen", "Song"))

    def test_parecido(self):
        self.assertEqual(lm.parecido("Hips Don't Lie (feat. Wyclef Jean)", "hips dont lie"), 1.0)
        self.assertLess(lm.parecido("Otra cosa", "Hips Don't Lie"), 0.2)

    def test_id_estable(self):
        a = lm.id_cancion({"yt": "abc"}, "m4a")
        self.assertEqual(a, lm.id_cancion({"yt": "abc", "titulo": "x"}, "m4a"))
        self.assertNotEqual(a, lm.id_cancion({"yt": "abc"}, "flac"))

    def test_portada_cuadrada(self):
        tmp = os.path.join(DATOS, "ancha.jpg")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=blue:s=1280x720", "-frames:v", "1", tmp],
                       check=True, stdin=subprocess.DEVNULL)
        with open(tmp, "rb") as f:
            out = lm.portada_cuadrada(f.read(), os.path.join(DATOS, "cuadrada.jpg"))
        self.assertTrue(out and out[:2] == b"\xff\xd8")
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", "-"],
                           input=out, capture_output=True, check=True)
        self.assertEqual(r.stdout.decode().strip(), "720,720")

    def test_spotify_extra_embed(self):
        """Sin claves, la lista de Spotify se lee de la página embed: también salen portada, creador e ids."""
        html = ('<script id="__NEXT_DATA__" type="application/json">' + json.dumps({"props": {"pageProps": {"state": {"data": {"entity": {
            "type": "playlist", "name": "Lista", "subtitle": "Luka", "coverArt": {"sources": [{"url": "chica", "width": 60}, {"url": "grande", "width": 640}]},
            "trackList": [{"title": "Tema", "subtitle": "Artista Uno", "duration": 200000, "uri": "spotify:track:abc123"}]}}}}}}) + "</script>")

        class R:
            def read(self):
                return html.encode()
        original = server.urllib.request.urlopen
        claves = server.spotify_keys
        server.urllib.request.urlopen = lambda *a, **k: R()
        server.spotify_keys = lambda: None
        try:
            extra = {}
            nombre, pistas, aviso = server.spotify_tracks("https://open.spotify.com/playlist/xyz", extra)
        finally:
            server.urllib.request.urlopen = original
            server.spotify_keys = claves
        self.assertEqual((nombre, pistas, aviso), ("Lista", [("Artista Uno", "Tema", 200.0)], None))
        self.assertEqual(extra["portada"], "grande")
        self.assertEqual(extra["creador"], "Luka")
        self.assertEqual(extra["pistas"], [{"id": "abc123"}])

    def test_elegir_video(self):
        """Gana el audio oficial con la duración correcta; versiones en vivo, nightcore o de otra canción, no."""
        resultados = {"entries": [
            {"id": "envivo", "title": "Queen - Bohemian Rhapsody (Live Aid 1985)", "channel": "Queen Official", "duration": 360},
            {"id": "night", "title": "Bohemian Rhapsody nightcore", "channel": "Fan", "duration": 300},
            {"id": "bueno", "title": "Bohemian Rhapsody", "channel": "Queen - Topic", "duration": 355},
            {"id": "largo", "title": "Bohemian Rhapsody 10 hours", "channel": "Queen - Topic", "duration": 36000}]}
        nada = {"entries": [{"id": "otro", "title": "Receta de pan casero", "channel": "Cocina", "duration": 600}]}
        respuesta = [resultados]

        class Falso:
            def __init__(self, *a, **k):
                pass

            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def extract_info(self, *a, **k):
                return respuesta[0]
        original = lm.yt_dlp.YoutubeDL
        lm.yt_dlp.YoutubeDL = Falso
        try:
            elegir = BUSCAR_REAL
            self.assertEqual(elegir("Queen", "Bohemian Rhapsody", 354, lm.Bitacora())["id"], "bueno")
            respuesta[0] = nada  # nada se parece: mejor que falte a meter otra canción
            self.assertIsNone(elegir("Queen", "Bohemian Rhapsody", 354, lm.Bitacora()))
        finally:
            lm.yt_dlp.YoutubeDL = original

    def test_leer_youtube(self):
        """Una playlist de YouTube: nombre, creador, portada y artista/título sacados de cada video."""
        info = {"title": "Mi lista", "channel": "Canal", "thumbnails": [{"url": "a"}, {"url": "b"}], "entries": [
            {"id": "id1", "title": "Karol G - Provenza (Official Video)", "channel": "KarolGVEVO", "duration": 210},
            {"id": "id2", "title": "[Private video]"},
            {"id": "id3", "title": "Flowers", "channel": "Miley Cyrus - Topic", "duration": 200},
            {"id": "id1", "title": "Karol G - Provenza (Official Video)", "channel": "KarolGVEVO", "duration": 210}]}

        class Falso:
            def __init__(self, *a, **k):
                pass

            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def extract_info(self, *a, **k):
                return info
        original = lm.yt_dlp.YoutubeDL
        lm.yt_dlp.YoutubeDL = Falso
        try:
            t = lm.Trabajo(texto="https://www.youtube.com/playlist?list=PL123", formato="m4a")
            t.leer()
        finally:
            lm.yt_dlp.YoutubeDL = original
            shutil.rmtree(t.carpeta, ignore_errors=True)
        self.assertEqual(t.playlist["nombre"], "Mi lista")
        self.assertEqual((t.playlist["creador"], t.playlist["portada"]), ("Canal", "b"))
        self.assertEqual([(c["artista"], c["titulo"], c["yt"]) for c in t.canciones],
                         [("Karol G", "Provenza", "id1"), ("Miley Cyrus", "Flowers", "id3")])

    @unittest.skipUnless(os.name == "nt", "la prioridad de Windows solo se prueba en Windows")
    def test_bajar_prioridad_windows(self):
        """En Windows de 64 bits el motor de verdad queda por debajo de lo normal (antes fallaba en silencio)."""
        codigo = ("import ctypes, liquid_motor as lm; lm.bajar_prioridad(); k = ctypes.WinDLL('kernel32');"
                  "k.GetCurrentProcess.restype = ctypes.c_void_p; k.GetPriorityClass.argtypes = (ctypes.c_void_p,);"
                  "print(k.GetPriorityClass(k.GetCurrentProcess()))")
        salida = subprocess.run([sys.executable, "-c", codigo], cwd=os.path.dirname(AQUI), capture_output=True,
                                text=True, check=True, stdin=subprocess.DEVNULL).stdout.strip()
        self.assertEqual(salida, str(0x00004000))  # BELOW_NORMAL_PRIORITY_CLASS


def tearDownModule():
    shutil.rmtree(DATOS, ignore_errors=True)


if __name__ == "__main__":
    unittest.main()
