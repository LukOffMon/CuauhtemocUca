#!/usr/bin/env bash
# Instala (o actualiza) el motor de Liquid en un servidor Ubuntu: Oracle Cloud Always Free u otro.
#
#   curl -fsSL https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/main/playlist-mp3/oracle/instalar.sh | sudo bash
#
# Se puede repetir sin miedo: la segunda vez actualiza el código y reinicia, sin tocar tu .env ni tus copias.
# Opciones (variables de entorno, todas opcionales):
#   RAMA=main                    rama del repo
#   MOTOR_DOMINIO=motor.tu.com   tu dominio (si no, se usa <ip>.sslip.io, gratis y sin registrarse)
#   CLOUDFLARE_TUNNEL_TOKEN=…    usar un túnel de Cloudflare en vez de abrir los puertos 80 y 443
#   CLAVES=2                     cuántas claves crear la primera vez (una por persona)
set -euo pipefail

REPO="https://github.com/LukOffMon/CuauhtemocUca.git"
RAMA="${RAMA:-main}"
DIR="${DIR:-/opt/liquid-motor}"
APP="$DIR/playlist-mp3"
CLAVES="${CLAVES:-2}"

dice() { printf '\n\033[1;32m▸ %s\033[0m\n' "$*"; }
avisa() { printf '\033[1;33m! %s\033[0m\n' "$*"; }
falla() { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || falla "Ejecútalo con sudo:  sudo bash $0"
. /etc/os-release 2>/dev/null || true
[ "${ID:-}" = "ubuntu" ] || avisa "Pensado para Ubuntu 22.04/24.04 (tienes ${PRETTY_NAME:-otro sistema}). Sigo, pero puede fallar."

# ── 1. Memoria: la máquina AMD gratis tiene 1 GB; con swap no se queda sin memoria al compilar ──
if [ ! -f /swapfile ] && [ "$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)" -lt 3000 ]; then
  dice "Creando 2 GB de swap (la máquina tiene poca memoria)"
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap -q /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# ── 2. Docker (de los repositorios de Ubuntu) ──
if ! docker compose version >/dev/null 2>&1; then
  dice "Instalando Docker"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -q
  apt-get install -y -q docker.io docker-compose-v2 git curl openssl
  systemctl enable --now docker
fi
command -v git >/dev/null || apt-get install -y -q git

# ── 3. El código ──
if [ -d "$DIR/.git" ]; then
  dice "Actualizando el código (rama $RAMA)"
  git -C "$DIR" fetch -q --depth 1 origin "$RAMA"
  git -C "$DIR" checkout -q -B "$RAMA" FETCH_HEAD
else
  dice "Bajando el código (rama $RAMA)"
  git clone -q --depth 1 --branch "$RAMA" "$REPO" "$DIR"
fi
cd "$APP"
mkdir -p datos

# ── 4. Configuración (.env) solo la primera vez ──
IP="$(curl -fs4 --max-time 10 https://api.ipify.org || curl -fs4 --max-time 10 https://ifconfig.me || true)"
ajusta() { # cambia (o añade) VARIABLE=valor en .env
  if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
if [ ! -f .env ]; then
  dice "Creando la configuración (.env)"
  claves=""
  for _ in $(seq 1 "$CLAVES"); do
    c="$(openssl rand -base64 24 | tr '+/' '-_' | tr -d '=')"
    claves="${claves:+$claves,}$c"
  done
  if [ -n "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]; then
    perfil="tunel"
    [ -n "${MOTOR_DOMINIO:-}" ] || falla "Con túnel, pon también MOTOR_DOMINIO (el Public hostname que diste al túnel)."
  else
    perfil="caddy"
    if [ -z "${MOTOR_DOMINIO:-}" ]; then
      [ -n "$IP" ] || falla "No pude saber la IP pública. Vuelve a probar con MOTOR_DOMINIO=… delante."
      MOTOR_DOMINIO="$(echo "$IP" | tr '.' '-').sslip.io"
    fi
  fi
  cp .env.example .env
  ajusta MOTOR_CLAVES "$claves"
  ajusta MOTOR_DOMINIO "$MOTOR_DOMINIO"
  ajusta MOTOR_URL_PUBLICA "https://$MOTOR_DOMINIO"
  ajusta COMPOSE_PROFILES "$perfil"
  ajusta CLOUDFLARE_TUNNEL_TOKEN "${CLOUDFLARE_TUNNEL_TOKEN:-}"
  chmod 600 .env
else
  dice "Ya hay configuración (.env): la respeto"
  # Un dominio nuevo pasado al ejecutar, o el dominio borrado (p. ej. porque cambió la IP): se pone al día
  actual="$(grep '^MOTOR_DOMINIO=' .env | cut -d= -f2- || true)"
  nuevo="${MOTOR_DOMINIO:-}"
  if [ -z "$nuevo" ] && [ -z "$actual" ] && [ -n "$IP" ]; then nuevo="$(echo "$IP" | tr '.' '-').sslip.io"; fi
  if [ -n "$nuevo" ] && [ "$nuevo" != "$actual" ]; then
    dice "Dirección nueva: https://$nuevo"
    ajusta MOTOR_DOMINIO "$nuevo"
    ajusta MOTOR_URL_PUBLICA "https://$nuevo"
  fi
  grep -q '^COMPOSE_PROFILES=' .env || ajusta COMPOSE_PROFILES caddy
fi
DOMINIO="$(grep "^MOTOR_DOMINIO=" .env | cut -d= -f2- || true)"
PERFIL="$(grep "^COMPOSE_PROFILES=" .env | cut -d= -f2- || true)"

# ── 5. Cortafuegos de la máquina (las imágenes de Oracle traen iptables que lo cierran todo menos SSH) ──
if [ "$PERFIL" = "caddy" ]; then
  if command -v firewall-cmd >/dev/null && firewall-cmd --state >/dev/null 2>&1; then
    firewall-cmd -q --permanent --add-service=http --add-service=https && firewall-cmd -q --reload
  elif command -v iptables >/dev/null; then
    for p in 80 443; do
      iptables -C INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null \
        || iptables -I INPUT 5 -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null \
        || iptables -I INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT
    done
    if command -v netfilter-persistent >/dev/null; then netfilter-persistent save >/dev/null 2>&1 || true
    elif [ -d /etc/iptables ]; then iptables-save > /etc/iptables/rules.v4; fi
  fi
fi

# ── 6. Arrancar ──
dice "Construyendo y arrancando (la primera vez tarda unos minutos)"
docker compose pull -q pot ${PERFIL:+$PERFIL} 2>/dev/null || true
docker compose up -d --build --remove-orphans
docker image prune -f >/dev/null 2>&1 || true

# ── 7. Comprobar ──
dice "Esperando a que el motor responda"
ok=""
for _ in $(seq 1 40); do
  if docker compose exec -T motor curl -fs http://127.0.0.1:8000/api/liquid/salud >/dev/null 2>&1; then ok=1; break; fi
  sleep 3
done
[ -n "$ok" ] || falla "El motor no arranca. Mira qué dice:  cd $APP && sudo docker compose logs motor"

publico=""
for _ in $(seq 1 30); do
  if curl -fs --max-time 10 "https://$DOMINIO/api/liquid/salud" >/dev/null 2>&1; then publico=1; break; fi
  sleep 5
done

echo
echo "════════════════════════════════════════════════════════════════════"
if [ -n "$publico" ]; then
  echo "  ✓ El motor está listo en internet"
else
  echo "  ✓ El motor funciona, pero aún no se llega desde internet por https."
  if [ "$PERFIL" = "caddy" ]; then
    echo "    Casi siempre es la «Security List» de Oracle: abre los puertos 80 y 443"
    echo "    (oracle/README.md, paso 4). Caddy saca el certificado solo en cuanto lleguen."
  else
    echo "    Revisa que el Public hostname del túnel apunte a http://motor:8000"
  fi
fi
echo
echo "  En Liquid → Copiar → Motor:"
echo "    Dirección:  https://$DOMINIO"
echo "    Clave:      (una de estas; una por persona)"
grep '^MOTOR_CLAVES=' .env | cut -d= -f2- | tr ',' '\n' | sed 's/^/                /'
echo
echo "  Guarda las claves en un lugar seguro. Para volver a verlas:"
echo "    sudo grep MOTOR_CLAVES $APP/.env"
echo "  Para actualizar más adelante, vuelve a ejecutar este mismo comando."
echo "════════════════════════════════════════════════════════════════════"
