param([Parameter(Mandatory=$true)][string]$App, [string]$Mode = "install")
# Two changes to editors\sdkjs\cell\sdk-all.js, both undone by -Mode uninstall:
# 1. ONLYOFFICE reserves the name BAHTTEXT but has no code behind it. The empty built-in is
#    renamed so that the function from the plugin is used instead.
# 2. native.js is appended, so that saving and PDF export know the same functions.
$ErrorActionPreference = "Stop"
$dir = Join-Path $App "editors\sdkjs\cell"
$js = Join-Path $dir "sdk-all.js"
$bin = Join-Path $dir "sdk-all.bin"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$ordinal = [System.StringComparison]::Ordinal
$original = '.prototype.name="BAHTTEXT"'
$renamed = '.prototype.name="BAHTTEXT.OFF"'
$begin = "`n/* ThaiBahtText begin */"
$end = "/* ThaiBahtText end */`n"
if (-not (Test-Path $js)) { Write-Host "sdk-all.js not found"; exit 1 }

$before = [System.IO.File]::ReadAllText($js, $utf8)

# back to the original text first, so that running this again or upgrading is safe
$text = $before.Replace($renamed, $original)
$from = $text.IndexOf($begin, $ordinal)
if ($from -ge 0) {
    $to = $text.IndexOf($end, $from, $ordinal)
    if ($to -lt 0) { Write-Host "BAHTTEXT: sdk-all.js is damaged, please reinstall ONLYOFFICE"; exit 1 }
    $text = $text.Remove($from, $to + $end.Length - $from)
}

if ($Mode -ne "uninstall") {
    if (-not $text.Contains($original)) { Write-Host "BAHTTEXT: this ONLYOFFICE version is not recognized"; exit 2 }
    $native = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "native.js"), $utf8).Replace("`r`n", "`n")
    $text = $text.Replace($original, $renamed) + $native
}
if ([string]::Equals($text, $before, $ordinal)) { Write-Host "BAHTTEXT: nothing to change"; exit 0 }
[System.IO.File]::WriteAllText($js, $text, $utf8)

# sdk-all.bin is a compiled copy of the old sdk-all.js: remove it and let ONLYOFFICE build a new one.
# Without it everything still works, only saving and exporting are a little slower.
if (Test-Path $bin) { Remove-Item $bin -Force }
$converter = Join-Path $App "converter"
$x2t = Join-Path $converter "x2t.exe"
if (Test-Path $x2t) {
    Write-Host "Rebuilding cache, please wait..."
    try { Start-Process -FilePath $x2t -ArgumentList "-create-js-snapshots" -WorkingDirectory $converter -WindowStyle Hidden -Wait }
    catch { Write-Host "Cache was not rebuilt (this is harmless)" }
}
Write-Host "BAHTTEXT updated"
exit 0
