# El motor de Liquid en Oracle Cloud (gratis)

Oracle regala para siempre (*Always Free*) una máquina ARM de hasta **4 núcleos y 24 GB de RAM**, con 200 GB de disco y 10 TB de tráfico al mes. Sobra para el motor. Se tarda unos 20 minutos.

**Lo que necesitas:** una cuenta de Oracle Cloud y un teléfono. No necesitas dominio: el https sale gratis con `<tu-ip>.sslip.io`.

> Oracle pide una tarjeta al registrarte para verificar que eres una persona. No cobra nada mientras te quedes en *Always Free*: la cuenta gratis no deja crear nada de pago sin que la mejores a mano. Usa una tarjeta tuya; las de prepago y las virtuales suelen fallar.

---

## 1. Crear la cuenta

1. Entra en **oracle.com/cloud/free** → *Start for free*.
2. **Home Region**: elige la más cercana con buena disponibilidad. Para México, *Mexico Central (Querétaro)* o *US West (Phoenix)*. **No se puede cambiar después**, y la máquina gratis solo existe en esa región.
3. Termina el registro (correo, teléfono, tarjeta). La cuenta puede tardar unos minutos en activarse.

## 2. Crear la máquina

### Opción rápida: desde Windows, con un comando

Hace los pasos 2, 3 y 4 solo: red, puertos, llave SSH y máquina ARM con el motor instalado. Si una zona está llena, prueba la siguiente. Al final muestra la dirección y las claves.

```powershell
py -m venv $HOME\.oci-cli; & $HOME\.oci-cli\Scripts\python.exe -m pip install oci-cli
powershell -ExecutionPolicy Bypass -File crear-maquina.ps1 -Region mx-queretaro-1
```

`-Region` es la *Home Region* de tu cuenta: sale arriba a la derecha en la consola. Se abre el navegador para que entres con tu cuenta; la contraseña la escribes tú en la página de Oracle y el script nunca la ve. Si ya creaste todo antes, lo reutiliza. Con `-Micro` usa la máquina AMD de 1 GB.

### Opción a mano, en la consola web

En la consola: menú ☰ → **Compute → Instances → Create instance**.

| Campo | Qué poner |
|---|---|
| Name | `liquid-motor` |
| Image | **Change image → Ubuntu → Canonical Ubuntu 24.04** (no la *Minimal*) |
| Shape | **Change shape → Ampere → VM.Standard.A1.Flex**, 2 OCPU y 12 GB (o 4 y 24: es todo gratis) |
| Networking | Deja *Create new virtual cloud network* y **Assign a public IPv4 address: Yes** |
| SSH keys | **Generate a key pair for me** → *Save private key* (guárdala: es tu llave para entrar) |
| Boot volume | Puedes subirlo a 100 GB (gratis hasta 200 GB en total) |

**Instalación automática (recomendado):** abre *Show advanced options → Management → Initialization script*, elige *Paste cloud-init script* y pega el contenido de [`cloud-init.sh`](cloud-init.sh). La máquina se instala sola al arrancar.

Pulsa **Create**. Cuando esté en verde (*Running*), apunta la **Public IP address**.

> **«Out of capacity for shape VM.Standard.A1.Flex»** es frecuente. Prueba otro *Availability domain* en la misma pantalla, vuelve a intentarlo más tarde (de madrugada suele haber hueco) o elige la shape **VM.Standard.E2.1.Micro** (AMD, 1 GB, también gratis). El script le añade swap y funciona, aunque baja menos canciones a la vez.

## 3. Abrir los puertos 80 y 443

Sin esto, nadie llega al motor desde internet.

1. En la página de la instancia: **Primary VNIC → Subnet** (el enlace) → **Security** (o *Security Lists*) → *Default Security List…*
2. **Add Ingress Rules**, dos veces:

| Source CIDR | IP Protocol | Destination Port Range |
|---|---|---|
| `0.0.0.0/0` | TCP | `80` |
| `0.0.0.0/0` | TCP | `443` |

(El cortafuegos de dentro de la máquina lo abre el script solo.)

## 4. Instalar el motor

**Si pegaste el cloud-init**, ya se está instalando: espera unos 10 minutos y salta al paso 5.

**Si no**, entra por SSH. En Windows, abre PowerShell:

```powershell
ssh -i C:\ruta\a\ssh-key.key ubuntu@<IP-PUBLICA>
```

y dentro de la máquina:

```bash
curl -fsSL https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/feat/liquid-motor/playlist-mp3/oracle/instalar.sh | sudo RAMA=feat/liquid-motor bash
```

(Cuando el PR del motor se fusione, cambia las dos `feat/liquid-motor` por `main`.)

## 5. Conectar Liquid

Al terminar, el script muestra algo así:

```
  En Liquid → Copiar → Motor:
    Dirección:  https://129-146-10-20.sslip.io
    Clave:      (una de estas; una por persona)
                k3J9…
                Qp0x…
```

Si usaste el cloud-init, lo ves con `sudo cat /var/log/liquid-motor.log`. Las claves siempre están en `sudo grep MOTOR_CLAVES /opt/liquid-motor/playlist-mp3/.env`.

En Liquid, ve a **Copiar → Motor**, pega la dirección y una clave y pulsa **Guardar y probar**. Tiene que decir «Conectado al motor…». Guarda las claves en un lugar seguro: quien tenga una puede usar tu motor.

---

## Después

| Para… | Haz |
|---|---|
| Actualizar el motor | Vuelve a ejecutar el comando del paso 4. Respeta tu `.env` y tus copias |
| Solo actualizar yt-dlp (si YouTube empieza a fallar) | `cd /opt/liquid-motor/playlist-mp3 && sudo docker compose restart motor` |
| Ver qué pasa | `sudo docker compose logs -f motor` (dentro de esa carpeta) |
| Añadir una clave para alguien | Añádela con una coma en `MOTOR_CLAVES` de `.env` y luego `sudo docker compose up -d` |
| Spotify con listas de más de 100 canciones | Mira «Spotify» en el [README del motor](../README.md). La Redirect URI es tu dirección `https://…sslip.io` |
| YouTube dice «not a bot» | Mira «Si YouTube bloquea al servidor» en el [README del motor](../README.md) (cookies de una cuenta secundaria) |

## Cosas de Oracle que conviene saber

- **Máquinas paradas:** Oracle puede reclamar una máquina *Always Free* que pase 7 días casi sin usar CPU, red ni memoria. Copiar playlists de vez en cuando suele bastar. Si un día desaparece, créala otra vez (pasos 2 a 5). Las canciones que ya tienes en tus dispositivos no se pierden. Mejorar la cuenta a *Pay As You Go* evita ese reclamo y lo gratis sigue gratis, pero a partir de ahí Oracle **sí** puede cobrar si creas algo fuera del plan gratis.
- **Si cambia la IP** (por ejemplo, al recrear la máquina), cambia también la dirección: borra `MOTOR_DOMINIO` y `MOTOR_URL_PUBLICA` del `.env`, vuelve a ejecutar el script y pon la nueva dirección en Liquid. Para que no cambie, en *Networking → IP Management* puedes reservar la IP (*Reserved public IP*); una es gratis.
- **¿Y si quiero mi propio dominio?** Apúntalo a la IP (registro A) y ejecuta el script con `MOTOR_DOMINIO=motor.tudominio.com` delante de `bash` la primera vez, o cámbialo en `.env`. Con Cloudflare también puedes usar su túnel en vez de abrir puertos: pasa `CLOUDFLARE_TUNNEL_TOKEN=…` y `MOTOR_DOMINIO=…`.
