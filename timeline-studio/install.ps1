$ErrorActionPreference = 'Stop'
$dest = Join-Path $env:APPDATA 'Adobe\CEP\extensions\com.aeshaper.studio'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
foreach ($name in @('CSXS','index.html','studio.js','host.jsx')) { Copy-Item (Join-Path $PSScriptRoot $name) $dest -Recurse -Force }
foreach ($v in @(11,12)) { $key = "HKCU:\Software\Adobe\CSXS.$v"; New-Item -Path $key -Force | Out-Null; New-ItemProperty -Path $key -Name PlayerDebugMode -Value '1' -PropertyType String -Force | Out-Null }
Write-Host 'Installed. Restart AE and open Window > Extensions > AEshaper Timeline Studio.'