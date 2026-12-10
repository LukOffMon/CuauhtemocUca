# Motor de Liquid en una laptop o PC con Windows 10/11.
# Abre PowerShell (no hace falta como administrador) y pega:
#
#   irm https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/feat/liquid-motor/playlist-mp3/windows/instalar.ps1 | iex
#
# Instala lo que falte (Python, ffmpeg, Deno y Tailscale, con winget), baja el motor, crea las claves y
# deja en el escritorio el acceso directo "Motor de Liquid". Se puede repetir: actualiza sin tocar
# tus claves ni tus copias. (Texto sin acentos a proposito: asi se lee bien en cualquier PowerShell.)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Rama = if ($env:LM_RAMA) { $env:LM_RAMA } else { 'feat/liquid-motor' }
$Base = if ($env:LM_BASE) { $env:LM_BASE } else { Join-Path $env:LOCALAPPDATA 'LiquidMotor' }

function Write-Paso($t) { Write-Host "`n> $t" -ForegroundColor Green }
function Write-Aviso($t) { Write-Host "! $t" -ForegroundColor Yellow }
function Update-Ruta {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
function Test-Comando($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Install-Programa($id, $nombre) {
  if (-not (Test-Comando winget)) {
    throw "Falta winget para instalar $nombre. Instala 'App Installer' desde la Microsoft Store y vuelve a probar."
  }
  Write-Paso "Instalando $nombre"
  winget install -e --id $id --silent --accept-source-agreements --accept-package-agreements | Out-Host
  Update-Ruta
}

Write-Host 'Motor de Liquid - instalacion' -ForegroundColor Cyan
Write-Host "Carpeta: $Base"
New-Item -ItemType Directory -Force $Base, (Join-Path $Base 'datos') | Out-Null

# 1. Programas que necesita
if ($env:LM_SIN_PROGRAMAS -ne '1') {
  $pyOk = $false
  if (Test-Comando py) { $pyOk = (& py -3 -c "import sys;print(sys.version_info>=(3,10))" 2>$null) -eq 'True' }
  if (-not $pyOk) { Install-Programa 'Python.Python.3.12' 'Python 3.12' }
  if (-not (Test-Comando ffmpeg)) { Install-Programa 'Gyan.FFmpeg' 'ffmpeg (convierte el audio)' }
  if (-not (Test-Comando deno)) { Install-Programa 'DenoLand.Deno' 'Deno (lo pide YouTube)' }
  if (-not (Test-Comando tailscale) -and -not (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) {
    Install-Programa 'Tailscale.Tailscale' 'Tailscale (la direccion https gratis)'
  }
}
if (-not (Test-Comando py)) { throw 'No encuentro Python. Cierra esta ventana, abre otra y vuelve a pegar el comando.' }

# 2. El motor (sin git: el ZIP del repo)
Write-Paso "Bajando el motor (rama $Rama)"
$zip = Join-Path $env:TEMP 'liquid-motor.zip'
$tmp = Join-Path $env:TEMP 'liquid-motor-zip'
$local = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { $null }
if ($env:LM_ORIGEN) {
  $origen = $env:LM_ORIGEN   # una carpeta local con el motor
} elseif ($local -and (Test-Path (Join-Path $local 'liquid_motor.py')) -and $local -ne (Join-Path $Base 'app')) {
  $origen = $local           # se ejecuto desde el ZIP descomprimido: se usa esa copia
  Write-Host "Uso el motor de esta carpeta: $origen"
} else {
  Invoke-WebRequest -UseBasicParsing "https://codeload.github.com/LukOffMon/CuauhtemocUca/zip/refs/heads/$Rama" -OutFile $zip
  if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
  Expand-Archive $zip $tmp
  $origen = Join-Path (Get-ChildItem $tmp -Directory | Select-Object -First 1).FullName 'playlist-mp3'
}
$app = Join-Path $Base 'app'
if (Test-Path $app) { Remove-Item -Recurse -Force $app }
Copy-Item -Recurse $origen $app
if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
if (Test-Path $zip) { Remove-Item -Force $zip }

# 3. Python aparte para el motor (no toca otros programas)
Write-Paso 'Preparando Python para el motor'
$venv = Join-Path $Base 'venv'
$py = Join-Path $venv 'Scripts\python.exe'
if (-not (Test-Path $py)) { & py -3 -m venv $venv }
& $py -m pip install -q --disable-pip-version-check --upgrade pip
& $py -m pip install -q --disable-pip-version-check -r (Join-Path $app 'requirements.txt')
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron instalar las piezas de Python.' }

# 4. Claves (solo la primera vez): una por persona
$claves = Join-Path $Base 'claves.txt'
if (-not (Test-Path $claves)) {
  Write-Paso 'Creando las claves'
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  $lista = 1..2 | ForEach-Object {
    $b = New-Object byte[] 24; $rng.GetBytes($b)
    [Convert]::ToBase64String($b).Replace('+', '-').Replace('/', '_').TrimEnd('=')
  }
  Set-Content -Encoding ascii $claves $lista
}

# 5. Accesos directos
$lanzador = Join-Path $app 'windows\iniciar.ps1'
if ($env:LM_SIN_ACCESOS -ne '1') {
  $shell = New-Object -ComObject WScript.Shell
  $destinos = @([Environment]::GetFolderPath('Desktop'))
  Write-Host ''
  $r = Read-Host 'Arrancar el motor solo cada vez que enciendas esta laptop? (S/n)'
  if ($r -notmatch '^[nN]') { $destinos += [Environment]::GetFolderPath('Startup') }
  foreach ($d in $destinos) {
    $lnk = $shell.CreateShortcut((Join-Path $d 'Motor de Liquid.lnk'))
    $lnk.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
    $lnk.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$lanzador`""
    $lnk.WorkingDirectory = $app
    $lnk.IconLocation = "$env:SystemRoot\System32\imageres.dll,103"
    if ($d -eq [Environment]::GetFolderPath('Startup')) { $lnk.WindowStyle = 7 }   # minimizada
    $lnk.Save()
  }
  Write-Host 'Acceso directo "Motor de Liquid" creado en el escritorio.'
}

Write-Paso 'Instalado. Arrancando el motor...'
if ($env:LM_NO_ARRANCAR -ne '1') {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $lanzador
}
