# Removes Vencord from Discord desktop and stops the automatic updates. Your Vencord settings are kept.
param([switch]$KeepFiles)
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072
$base = Join-Path $env:APPDATA "Vencord"
$exe  = Join-Path $base "VencordInstallerCli.exe"
$map  = @{ "Discord" = "stable"; "DiscordPTB" = "ptb"; "DiscordCanary" = "canary" }
try {
    $running = Get-Process -Name "Discord*" -ErrorAction SilentlyContinue
    if ($running) {
        $a = Read-Host "Discord is running and must be closed first. Close it now? (Y/N)"
        if ($a -notmatch '^[Yy]') { Write-Host "Cancelled." -ForegroundColor Yellow; return }
        $running | Stop-Process -Force; Start-Sleep -Seconds 3
    }
    Unregister-ScheduledTask -TaskName "Vencord Modular Update" -Confirm:$false -ErrorAction SilentlyContinue
    if (-not (Test-Path $exe)) {
        New-Item -ItemType Directory -Force -Path $base | Out-Null
        Invoke-WebRequest -Uri "https://github.com/Vencord/Installer/releases/latest/download/VencordInstallerCli.exe" -OutFile $exe -UseBasicParsing
    }
    $targetsFile = Join-Path $base "desktop-targets.txt"
    $names = if (Test-Path $targetsFile) { Get-Content $targetsFile | Where-Object { $_ -and $map.ContainsKey($_) } } else { @() }
    if (-not $names) { $names = @("Discord") }
    $env:VENCORD_DEV_INSTALL = "1"
    foreach ($n in $names) { Write-Host "Unpatching $n..."; & $exe -uninstall -branch $map[$n] }
    if (-not $KeepFiles) {
        Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $base "dist\patcher.js"), (Join-Path $base "dist\preload.js"), (Join-Path $base "dist\renderer.js"), (Join-Path $base "dist\renderer.css"), (Join-Path $base "dist\signature.txt"), (Join-Path $base "update-desktop.ps1"), $targetsFile, $exe
    }
    Write-Host "Done. Vencord is removed from Discord desktop (settings in $base\settings were kept)." -ForegroundColor Green
} catch { Write-Host "Something went wrong: $($_.Exception.Message)" -ForegroundColor Red }
