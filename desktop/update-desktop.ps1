# Keeps Vencord on Discord desktop in sync with this repo's "build" release.
# Runs by itself (Task Scheduler: at logon and every 6 hours) and can be run by hand.
#   -Force      re-download even if nothing changed
#   -NoRepair   do not re-patch Discord after Discord itself updated
param(
    [string]$Repo = "iconic-familyyy/vencord-modular",
    [switch]$Force,
    [switch]$NoRepair
)
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072  # TLS 1.2

$base  = Join-Path $env:APPDATA "Vencord"
$dist  = Join-Path $base "dist"
$log   = Join-Path $base "desktop-update.log"
$rel   = "https://github.com/$Repo/releases/download/build"
$files = "patcher.js", "preload.js", "renderer.js", "renderer.css"
$map   = @{ "Discord" = "stable"; "DiscordPTB" = "ptb"; "DiscordCanary" = "canary" }

function Log($m) {
    Write-Host $m
    try { Add-Content -Path $log -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $m) } catch { }
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) ("vc-update-" + [guid]::NewGuid().ToString("N"))
$failed = $false
try {
    New-Item -ItemType Directory -Force -Path $dist, $tmp | Out-Null

    # 1) new Vencord files?
    $sigTmp = Join-Path $tmp "signature.txt"
    Invoke-WebRequest -Uri "$rel/signature.txt" -OutFile $sigTmp -UseBasicParsing
    $new = (Get-Content $sigTmp -Raw).Trim()
    $sigFile = Join-Path $dist "signature.txt"
    $old = if (Test-Path $sigFile) { (Get-Content $sigFile -Raw).Trim() } else { "" }

    if ($Force -or -not $new -or $new -ne $old) {
        foreach ($f in $files) { Invoke-WebRequest -Uri "$rel/$f" -OutFile (Join-Path $tmp $f) -UseBasicParsing }
        foreach ($f in $files) {
            if ((Get-Item (Join-Path $tmp $f)).Length -lt 500) { throw "$f downloaded incomplete" }
        }
        if (-not ((Get-Content (Join-Path $tmp "patcher.js") -TotalCount 1) -like "// Vencord*")) { throw "patcher.js does not look like Vencord" }
        foreach ($f in $files) { Copy-Item (Join-Path $tmp $f) -Destination $dist -Force }
        if (-not (Test-Path (Join-Path $dist "package.json"))) { Set-Content -Path (Join-Path $dist "package.json") -Value "{}" }
        Copy-Item $sigTmp -Destination $sigFile -Force
        Log "Updated Vencord files to $new. Press Ctrl+R in Discord (restart Discord fully if the loader itself changed)."
    } else {
        Log "Vencord files are up to date ($new)."
    }
} catch {
    $failed = $true
    Log ("Update check failed: " + $_.Exception.Message)
} finally {
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}

# 2) did Discord update itself (which removes the patch)? re-patch the installs that were patched before
if (-not $NoRepair) {
    try {
        $targetsFile = Join-Path $base "desktop-targets.txt"
        $exe = Join-Path $base "VencordInstallerCli.exe"
        if ((Test-Path $targetsFile) -and (Test-Path $exe) -and -not (Get-Process -Name "Discord*" -ErrorAction SilentlyContinue)) {
            foreach ($name in (Get-Content $targetsFile | Where-Object { $_ -and $map.ContainsKey($_) })) {
                $root = Join-Path $env:LOCALAPPDATA $name
                if (-not (Test-Path $root)) { continue }
                $latest = Get-ChildItem $root -Directory -Filter "app-*" | Sort-Object { try { [version]($_.Name -replace '^app-', '') } catch { [version]"0.0" } } -Descending | Select-Object -First 1
                if ($latest -and -not (Test-Path (Join-Path $latest.FullName "resources\_app.asar"))) {
                    Log "$name was updated and is no longer patched. Re-patching..."
                    $env:VENCORD_DEV_INSTALL = "1"
                    & $exe -install -branch $map[$name] *> $null
                    Log ("Re-patch of $name finished (exit code $LASTEXITCODE).")
                }
            }
        }
    } catch { Log ("Re-patch failed: " + $_.Exception.Message) }
}
if ($failed) { exit 1 }
