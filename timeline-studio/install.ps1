$ErrorActionPreference = 'Stop'
$dest = Join-Path $env:APPDATA 'Adobe\CEP\extensions\com.aeshaper.studio'
if (Get-Process AfterFX -ErrorAction SilentlyContinue) { throw 'Close After Effects before installing.' }
if (Test-Path $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
New-Item -ItemType Directory -Force -Path $dest | Out-Null
foreach ($name in @('CSXS','index.html','studio.js','host.jsx')) { Copy-Item (Join-Path $PSScriptRoot $name) $dest -Recurse -Force }
foreach ($v in @(11,12)) { $key = "HKCU:\Software\Adobe\CSXS.$v"; New-Item -Path $key -Force | Out-Null; New-ItemProperty -Path $key -Name PlayerDebugMode -Value '1' -PropertyType String -Force | Out-Null }
if (-not (Select-String -LiteralPath (Join-Path $dest 'studio.js') -Pattern 'refreshArt' -Quiet)) { throw 'Installed script is missing V2 controls.' }
Write-Host 'Verified V2 controls in installed studio.js.'
Write-Host 'Installed. Restart AE and open Window > Extensions > AEshaper Timeline Studio.'