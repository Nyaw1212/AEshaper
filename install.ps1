$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'panels\AEshaper.jsx'
$destination = 'C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\ScriptUI Panels\AEshaper.jsx'
if (!(Test-Path -LiteralPath $source)) { throw "Missing script: $source" }
if (!(Test-Path -LiteralPath (Split-Path $destination))) { throw "After Effects 2024 ScriptUI Panels folder not found." }
if (Get-Process AfterFX -ErrorAction SilentlyContinue) { throw "Close After Effects before installing." }
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (!$admin) {
    $p = Start-Process powershell.exe -Verb RunAs -Wait -PassThru -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "' + $PSCommandPath + '"')
    if ($p.ExitCode -ne 0) { throw "Installation failed (exit $($p.ExitCode))." }
    Write-Host 'AEshaper installed successfully.'
    return
}
Copy-Item -LiteralPath $source -Destination $destination -Force
Write-Host 'AEshaper installed successfully.'
