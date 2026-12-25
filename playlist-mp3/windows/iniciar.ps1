# Arranca el motor de Liquid en esta laptop y lo publica en internet con Tailscale Funnel (https gratis).
# Lo abre el acceso directo "Motor de Liquid". Mientras esta ventana esté abierta, el motor funciona
# y la laptop no se duerme. Para pararlo, cierra la ventana.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Host.UI.RawUI.WindowTitle = 'Motor de Liquid'
$app = Split-Path -Parent $PSScriptRoot
$Base = Split-Path -Parent $app
$py = Join-Path $Base 'venv\Scripts\python.exe'
$Puerto = 8811
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

function Write-Paso($t) { Write-Host "`n> $t" -ForegroundColor Green }
function Write-Aviso($t) { Write-Host "! $t" -ForegroundColor Yellow }
function Stop-Error($t) { Write-Host "`nx $t" -ForegroundColor Red; Read-Host 'Pulsa Enter para cerrar'; exit 1 }
function Test-Url($u) { try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 8 $u).StatusCode -eq 200 } catch { $false } }

if (-not (Test-Path $py)) { Stop-Error 'Falta la instalación. Vuelve a pegar el comando de instalación en PowerShell.' }
$claves = @(Get-Content (Join-Path $Base 'claves.txt') | Where-Object { $_.Trim() })

# Que la laptop no se duerma mientras el motor está encendido (la pantalla sí puede apagarse)
try {
  Add-Type -Namespace Liquid -Name Energia -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
  [void][Liquid.Energia]::SetThreadExecutionState([uint32]'0x80000001')   # ES_CONTINUOUS | ES_SYSTEM_REQUIRED
} catch { }

# 1. yt-dlp al día (YouTube cambia a menudo)
Write-Paso 'Poniendo al día yt-dlp'
$antes = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
& $py -m pip install -q --disable-pip-version-check -U 'yt-dlp[default]' 2>$null
if ($LASTEXITCODE -ne 0) { Write-Aviso 'No se pudo actualizar (¿sin internet?). Sigo con el que hay.' }
$ErrorActionPreference = $antes

# 2. Tailscale: la dirección https pública
$dominio = $null
if ($env:LM_SIN_FUNNEL -ne '1') {
  $ts = (Get-Command tailscale -ErrorAction SilentlyContinue).Source
  if (-not $ts -and (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) { $ts = "$env:ProgramFiles\Tailscale\tailscale.exe" }
  if (-not $ts) { Stop-Error 'Falta Tailscale. Vuelve a pegar el comando de instalación.' }
  function Get-Estado { try { (& $ts status --json 2>$null | Out-String | ConvertFrom-Json) } catch { $null } }
  $estado = Get-Estado
  if (-not $estado -or $estado.BackendState -ne 'Running') {
    Write-Paso 'Entra en Tailscale (se abre el navegador; con tu cuenta de Google sirve)'
    $ErrorActionPreference = 'Continue'
    & $ts up
    $ErrorActionPreference = 'Stop'
    for ($i = 0; $i -lt 60 -and -not ($estado -and $estado.BackendState -eq 'Running'); $i++) { Start-Sleep 3; $estado = Get-Estado }
    if (-not $estado -or $estado.BackendState -ne 'Running') { Stop-Error 'Tailscale no quedó conectado.' }
  }
  $dominio = $estado.Self.DNSName.TrimEnd('.')
  $env:MOTOR_URL_PUBLICA = "https://$dominio"
}

# 3. El motor (solo en esta laptop; a internet sale únicamente por Tailscale)
Write-Paso 'Arrancando el motor'
$env:MOTOR_DATOS = Join-Path $Base 'datos'
$env:MOTOR_CLAVES = $claves -join ','
# Copiar funciona sin clave para cualquiera que use Liquid: la música se queda solo en su dispositivo.
# Para volver a pedir clave, crea la variable de entorno MOTOR_ABIERTO con el valor 0.
if (-not $env:MOTOR_ABIERTO) { $env:MOTOR_ABIERTO = '1' }
$env:MOTOR_HOST = '127.0.0.1'
$env:PORT = "$Puerto"
$env:PYTHONUTF8 = '1'
$env:PYTHONUNBUFFERED = '1'
$motor = Start-Process -FilePath $py -ArgumentList 'server.py' -WorkingDirectory $app -NoNewWindow -PassThru
$listo = $false
for ($i = 0; $i -lt 30 -and -not $motor.HasExited; $i++) {
  if (Test-Url "http://127.0.0.1:$Puerto/api/liquid/salud") { $listo = $true; break }
  Start-Sleep 1
}
if (-not $listo) { Stop-Error 'El motor no arrancó. Mira los mensajes de arriba.' }

# 4. Publicarlo: https://<laptop>.<red>.ts.net → este motor
$publico = $false
if ($dominio) {
  Write-Paso "Publicando en https://$dominio"
  Write-Host '  (La primera vez Tailscale puede pedirte que actives Funnel: abre el enlace que salga y acéptalo.)'
  $ErrorActionPreference = 'Continue'
  & $ts funnel --bg --yes $Puerto
  $ErrorActionPreference = 'Stop'
  for ($i = 0; $i -lt 24; $i++) {
    if (Test-Url "https://$dominio/api/liquid/salud") { $publico = $true; break }
    Start-Sleep 5
  }
}

Write-Host ''
Write-Host '════════════════════════════════════════════════════════════════════' -ForegroundColor Cyan
if ($publico) { Write-Host '  ✓ Motor de Liquid encendido y en internet' -ForegroundColor Green }
elseif ($dominio) { Write-Aviso '  El motor está encendido, pero aún no responde desde internet. Espera un minuto y prueba en Liquid.' }
else { Write-Host '  ✓ Motor encendido (solo en esta laptop)' -ForegroundColor Green }
Write-Host ''
Write-Host '  En Liquid (en el teléfono o donde quieras) → Copiar → Motor:'
if ($dominio) { Write-Host "    Dirección:  https://$dominio" -ForegroundColor White; try { Set-Clipboard "https://$dominio" } catch { } }
else { Write-Host "    Dirección:  http://127.0.0.1:$Puerto" -ForegroundColor White }
if ($env:MOTOR_ABIERTO -eq '1') {
  Write-Host '    Clave:      no hace falta, cualquiera puede copiar a su propio dispositivo'
} else {
  Write-Host '    Clave:      (una de estas; una por persona)'
  $claves | ForEach-Object { Write-Host "                $_" -ForegroundColor White }
}
Write-Host ''
Write-Host '  Mientras esta ventana esté abierta, el motor funciona. Para pararlo, ciérrala.'
Write-Host "  Las claves están en $(Join-Path $Base 'claves.txt')"
Write-Host '════════════════════════════════════════════════════════════════════' -ForegroundColor Cyan
Write-Host ''

$motor.WaitForExit()
Stop-Error 'El motor se detuvo.'
