param([Parameter(Mandatory=$true)][string]$App, [string]$Mode = "install")
# Adds (or removes) a Thai table to the ONLYOFFICE Home/start page (index.html)
$ErrorActionPreference = "Stop"
$index = Join-Path $App "index.html"
$backup = "$index.thbak"
$utf8 = New-Object System.Text.UTF8Encoding($false)
if (-not (Test-Path $index)) { Write-Host "index.html not found"; exit 1 }

if ($Mode -eq "uninstall") {
    if (Test-Path $backup) { Copy-Item $backup $index -Force; Remove-Item $backup -Force; Write-Host "Home page restored" }
    exit 0
}

$html = [System.IO.File]::ReadAllText($index, $utf8)
$marker = '"../../locale/th.js":'
if ($html.Contains($marker)) {
    # already patched: restore original first so a new table can be applied
    if (Test-Path $backup) { $html = [System.IO.File]::ReadAllText($backup, $utf8) }
    else { Write-Host "Home page already has Thai"; exit 0 }
}
$anchor = 'Object.assign({"../../locale/'
$pos = $html.IndexOf($anchor)
if ($pos -lt 0) { Write-Host "Home page format not recognized - skipped"; exit 2 }
if (-not (Test-Path $backup)) { [System.IO.File]::WriteAllText($backup, $html, $utf8) }
$json = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "home-th.json"), $utf8).Trim()
$insertAt = $pos + 'Object.assign({'.Length
$html = $html.Insert($insertAt, $marker + '{default:' + $json + '},')
[System.IO.File]::WriteAllText($index, $html, $utf8)
Write-Host "Home page patched"
exit 0
