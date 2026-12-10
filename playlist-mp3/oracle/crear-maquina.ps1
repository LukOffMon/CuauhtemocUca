<#
  Crea desde Windows la máquina gratis de Oracle Cloud con el motor de Liquid ya instalado.

    powershell -ExecutionPolicy Bypass -File crear-maquina.ps1 -Region mx-queretaro-1

  Antes: tener la cuenta de Oracle creada y la herramienta oci instalada aparte, para no chocar con otros paquetes:
    py -m venv $HOME\.oci-cli; & $HOME\.oci-cli\Scripts\python.exe -m pip install oci-cli
  Abre el navegador para que entres con tu cuenta. La contraseña la escribes tú en la página de Oracle:
  este script nunca la ve. Todo lo que crea es Always Free. Si ya existe, lo reutiliza: se puede repetir.

  -Region   la «Home Region» de tu cuenta (arriba a la derecha en la consola), p. ej. mx-queretaro-1,
            us-phoenix-1, us-ashburn-1, sa-saopaulo-1
  -Ocpus    núcleos ARM (1-4; gratis hasta 4 y 24 GB entre todas tus máquinas). La RAM es 6 GB por núcleo
  -Micro    usar la máquina AMD de 1 GB (si las ARM están agotadas)
  -Rama     rama del repo que instala (feat/liquid-motor hasta que se fusione el PR; luego main)
#>
param(
  [Parameter(Mandatory = $true)][string]$Region,
  [ValidateRange(1, 4)][int]$Ocpus = 2,
  [switch]$Micro,
  [string]$Rama = 'feat/liquid-motor',
  [string]$Perfil = 'liquid',
  # api_key: con una llave de API en ~/.oci/config (si el inicio de sesión del navegador no funciona)
  [ValidateSet('security_token', 'api_key')][string]$Auth = 'security_token'
)
$ErrorActionPreference = 'Stop'
$Nombre = 'liquid-motor'
$Tmp = Join-Path $env:TEMP 'liquid-motor-oci'
New-Item -ItemType Directory -Force $Tmp | Out-Null

function Write-Paso($t) { Write-Host "`n> $t" -ForegroundColor Green }
function Write-Aviso($t) { Write-Host "! $t" -ForegroundColor Yellow }
function Stop-Error($t) { Write-Host "x $t" -ForegroundColor Red; exit 1 }

# oci: el que esté en el PATH o el que instaló pip --user
$Oci = (Get-Command oci -ErrorAction SilentlyContinue).Source
if (-not $Oci -and (Test-Path "$HOME\.oci-cli\Scripts\oci.exe")) { $Oci = "$HOME\.oci-cli\Scripts\oci.exe" }
if (-not $Oci) {
  $pyScripts = & py -c "import sysconfig;print(sysconfig.get_path('scripts','nt_user'))" 2>$null
  if ($pyScripts -and (Test-Path (Join-Path $pyScripts 'oci.exe'))) { $Oci = Join-Path $pyScripts 'oci.exe' }
}
if (-not $Oci) { Stop-Error 'Falta la herramienta oci. Instálala con:  py -m venv $HOME\.oci-cli; & $HOME\.oci-cli\Scripts\python.exe -m pip install oci-cli' }

# Llama a oci con la sesión del navegador y devuelve el JSON ya leído
function Invoke-Oci {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Argumentos)
  # stdout = JSON; stderr (avisos de «esperando…» y errores) aparte. En PowerShell 5.1 el stderr de un
  # programa con «Stop» se volvería una excepción: se relaja solo aquí.
  $errores = Join-Path $Tmp 'stderr.txt'
  $antes = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try { $salida = & $Oci @Argumentos --auth $Auth --profile $Perfil --region $Region 2>$errores }
  finally { $ErrorActionPreference = $antes }
  $texto = ($salida | ForEach-Object { "$_" }) -join "`n"
  if ($LASTEXITCODE -ne 0) { throw ((Get-Content $errores -Raw -ErrorAction SilentlyContinue) + $texto) }
  $inicio = $texto.IndexOfAny([char[]]'{[')
  if ($inicio -ge 0) { return ($texto.Substring($inicio) | ConvertFrom-Json) }
  return $null
}
function Write-Json($nombre, $obj) {
  $ruta = Join-Path $Tmp $nombre
  [IO.File]::WriteAllText($ruta, (ConvertTo-Json $obj -Depth 10 -Compress), (New-Object Text.UTF8Encoding $false))
  return "file://$($ruta -replace '\\','/')"
}

# ── 1. Entrar (en el navegador) ──
Write-Paso 'Comprobando tu sesión de Oracle'
if ($Auth -eq 'security_token') {
$ErrorActionPreference = 'Continue'
& $Oci session validate --auth security_token --profile $Perfil --region $Region 2>$null | Out-Null
$valida = $LASTEXITCODE -eq 0
$ErrorActionPreference = 'Stop'
if (-not $valida) {
  Write-Host 'Se abre el navegador: entra con tu cuenta de Oracle y vuelve aquí.'
  & $Oci session authenticate --region $Region --profile-name $Perfil
  if ($LASTEXITCODE -ne 0) { Stop-Error 'No se completó el inicio de sesión.' }
}
}
$config = Get-Content (Join-Path $HOME '.oci\config') -Raw
$bloque = [regex]::Match($config, "(?ms)^\[$Perfil\](.*?)(?=^\[|\z)").Groups[1].Value
$Tenancy = [regex]::Match($bloque, '(?m)^tenancy\s*=\s*(\S+)').Groups[1].Value
if (-not $Tenancy) { Stop-Error "No encuentro la tenancy del perfil [$Perfil] en ~/.oci/config." }
$Comp = $Tenancy   # todo en el compartimento raíz

# La máquina gratis solo existe en la región principal (Home Region): si se pidió otra, se usa la buena
$casa = ((Invoke-Oci iam region-subscription list --tenancy-id $Tenancy).data | Where-Object { $_.'is-home-region' } | Select-Object -First 1).'region-name'
if ($casa -and $casa -ne $Region) {
  Write-Aviso "Tu región principal es $casa (no $Region): uso $casa, que es donde está lo gratis."
  $Region = $casa
}

# ── 2. Red: VCN, salida a internet y puertos 22, 80 y 443 ──
Write-Paso 'Preparando la red'
$vcn = (Invoke-Oci network vcn list --compartment-id $Comp --display-name "$Nombre-red" --all).data | Select-Object -First 1
if (-not $vcn) {
  $vcn = (Invoke-Oci network vcn create --compartment-id $Comp --display-name "$Nombre-red" --cidr-blocks (Write-Json 'cidr.json' @('10.0.0.0/16')) --dns-label liquidmotor --wait-for-state AVAILABLE).data
}
$igw = (Invoke-Oci network internet-gateway list --compartment-id $Comp --vcn-id $vcn.id --all).data | Select-Object -First 1
if (-not $igw) {
  $igw = (Invoke-Oci network internet-gateway create --compartment-id $Comp --vcn-id $vcn.id --is-enabled true --display-name "$Nombre-internet" --wait-for-state AVAILABLE).data
}
$reglasRuta = Write-Json 'rutas.json' @(@{ destination = '0.0.0.0/0'; destinationType = 'CIDR_BLOCK'; networkEntityId = $igw.id })
Invoke-Oci network route-table update --rt-id $vcn.'default-route-table-id' --route-rules $reglasRuta --force | Out-Null

$entrada = @(22, 80, 443) | ForEach-Object {
  @{ source = '0.0.0.0/0'; protocol = '6'; isStateless = $false; tcpOptions = @{ destinationPortRange = @{ min = $_; max = $_ } } }
}
$salidaReglas = @(@{ destination = '0.0.0.0/0'; protocol = 'all'; isStateless = $false })
$sl = (Invoke-Oci network security-list list --compartment-id $Comp --vcn-id $vcn.id --display-name "$Nombre-puertos" --all).data | Select-Object -First 1
if (-not $sl) {
  $sl = (Invoke-Oci network security-list create --compartment-id $Comp --vcn-id $vcn.id --display-name "$Nombre-puertos" --ingress-security-rules (Write-Json 'entrada.json' $entrada) --egress-security-rules (Write-Json 'salida.json' $salidaReglas) --wait-for-state AVAILABLE).data
}
$subred = (Invoke-Oci network subnet list --compartment-id $Comp --vcn-id $vcn.id --display-name "$Nombre-subred" --all).data | Select-Object -First 1
if (-not $subred) {
  $subred = (Invoke-Oci network subnet create --compartment-id $Comp --vcn-id $vcn.id --display-name "$Nombre-subred" --cidr-block '10.0.0.0/24' --dns-label motor --security-list-ids (Write-Json 'sl.json' @($sl.id)) --route-table-id $vcn.'default-route-table-id' --wait-for-state AVAILABLE).data
}

# ── 3. ¿Ya existe la máquina? ──
$vm = (Invoke-Oci compute instance list --compartment-id $Comp --display-name $Nombre --all).data |
  Where-Object { $_.'lifecycle-state' -notin @('TERMINATED', 'TERMINATING') } | Select-Object -First 1

if (-not $vm) {
  # ── 4. Llave SSH para entrar a la máquina ──
  $llave = Join-Path $HOME '.ssh\liquid-motor'
  if (-not (Test-Path $llave)) {
    Write-Paso "Creando tu llave SSH ($llave)"
    New-Item -ItemType Directory -Force (Split-Path $llave) | Out-Null
    & ssh-keygen -q -t ed25519 -N '""' -C liquid-motor -f $llave
    if (-not (Test-Path "$llave.pub")) { & ssh-keygen -q -t ed25519 -N "" -C liquid-motor -f $llave }
  }
  $publica = (Get-Content "$llave.pub" -Raw).Trim()

  # ── 5. Imagen Ubuntu 24.04 para la forma elegida ──
  $forma = if ($Micro) { 'VM.Standard.E2.1.Micro' } else { 'VM.Standard.A1.Flex' }
  Write-Paso "Buscando Ubuntu 24.04 para $forma"
  $imagen = (Invoke-Oci compute image list --compartment-id $Comp --operating-system 'Canonical Ubuntu' --operating-system-version '24.04' --shape $forma --sort-by TIMECREATED --sort-order DESC --all).data |
    Where-Object { $_.'display-name' -notmatch 'Minimal' } | Select-Object -First 1
  if (-not $imagen) { Stop-Error 'No encontré la imagen de Ubuntu 24.04 en esta región.' }

  # ── 6. Crear: prueba cada zona (Availability Domain) hasta que haya hueco ──
  $cloudInit = @"
#!/bin/bash
curl -fsSL "https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/$Rama/playlist-mp3/oracle/instalar.sh" -o /root/instalar-motor.sh
RAMA="$Rama" bash /root/instalar-motor.sh > /var/log/liquid-motor.log 2>&1
chmod 600 /var/log/liquid-motor.log
"@ -replace "`r", ''
  $meta = Write-Json 'meta.json' @{
    ssh_authorized_keys = $publica
    user_data           = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($cloudInit))
  }
  $zonas = (Invoke-Oci iam availability-domain list --compartment-id $Comp).data
  foreach ($zona in $zonas) {
    Write-Paso "Creando la máquina en $($zona.name)"
    $argumentos = @('compute', 'instance', 'launch', '--compartment-id', $Comp, '--availability-domain', $zona.name,
      '--display-name', $Nombre, '--shape', $forma, '--image-id', $imagen.id, '--subnet-id', $subred.id,
      '--assign-public-ip', 'true', '--metadata', $meta, '--boot-volume-size-in-gbs', '100')
    if (-not $Micro) { $argumentos += @('--shape-config', (Write-Json 'forma.json' @{ ocpus = $Ocpus; memoryInGBs = 6 * $Ocpus })) }
    try { $vm = (Invoke-Oci @argumentos).data; break }
    catch {
      if ("$_" -match 'capacity|LimitExceeded') { Write-Aviso "Sin hueco en $($zona.name)."; continue }
      throw
    }
  }
  if (-not $vm) {
    Stop-Error ('Oracle no tiene máquinas ARM libres ahora mismo en esta región. Vuelve a ejecutarlo más tarde ' +
      '(de madrugada suele haber), o añade -Micro para usar la AMD de 1 GB.')
  }
} else {
  Write-Paso "La máquina $Nombre ya existe: la uso"
}

# ── 7. Esperar a que arranque y sacar su IP ──
Write-Paso 'Esperando a que arranque'
for ($i = 0; $i -lt 60; $i++) {
  $vm = (Invoke-Oci compute instance get --instance-id $vm.id).data
  if ($vm.'lifecycle-state' -eq 'RUNNING') { break }
  Start-Sleep -Seconds 10
}
$ip = ((Invoke-Oci compute instance list-vnics --instance-id $vm.id).data | Select-Object -First 1).'public-ip'
if (-not $ip) { Stop-Error 'La máquina no tiene IP pública.' }
$dominio = ($ip -replace '\.', '-') + '.sslip.io'
Write-Host "IP pública: $ip"

# ── 8. Esperar al motor (se instala solo dentro: 5-10 minutos) ──
Write-Paso "Instalando el motor dentro de la máquina (5-10 minutos) en https://$dominio"
$listo = $false
for ($i = 0; $i -lt 90; $i++) {
  try {
    $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 "https://$dominio/api/liquid/salud"
    if ($r.StatusCode -eq 200) { $listo = $true; break }
  } catch { }
  Write-Host -NoNewline '.'
  Start-Sleep -Seconds 10
}
Write-Host ''
$llave = Join-Path $HOME '.ssh\liquid-motor'
$claves = $null
if (Test-Path $llave) {
  $ErrorActionPreference = 'Continue'
  $claves = & ssh -i $llave -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 "ubuntu@$ip" 'sudo grep ^MOTOR_CLAVES= /opt/liquid-motor/playlist-mp3/.env' 2>$null
  $ErrorActionPreference = 'Stop'
}

Write-Host ''
Write-Host '════════════════════════════════════════════════════════════════════'
if ($listo) { Write-Host '  Listo: el motor está en internet' -ForegroundColor Green }
else { Write-Aviso '  La máquina está creada, pero el motor aún no responde. Mira cómo va con:'; Write-Host "    ssh -i $llave ubuntu@$ip sudo tail -n 30 /var/log/liquid-motor.log" }
Write-Host ''
Write-Host '  En Liquid → Copiar → Motor:'
Write-Host "    Dirección:  https://$dominio"
if ($claves) {
  Write-Host '    Clave:      (una de estas; una por persona)'
  (($claves -replace '^MOTOR_CLAVES=', '') -split ',') | ForEach-Object { Write-Host "                $_" }
} else {
  Write-Host "    Clave:      ssh -i $llave ubuntu@$ip sudo grep MOTOR_CLAVES /opt/liquid-motor/playlist-mp3/.env"
}
Write-Host ''
Write-Host "  Entrar a la máquina:  ssh -i $llave ubuntu@$ip"
Write-Host '════════════════════════════════════════════════════════════════════'
