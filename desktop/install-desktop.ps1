# Installs Vencord (modular build: ModuleLoader + your modules) into the Discord DESKTOP app on Windows.
# It uses the official Vencord installer to patch Discord, but loads the files of THIS repo's build.
# Run again any time to repair (for example after Discord updated itself).
param(
    [string]$Repo = "iconic-familyyy/vencord-modular",
    [ValidateSet("auto", "stable", "ptb", "canary")][string]$Branch = "auto",
    [switch]$NoAutoUpdate,
    [switch]$NoAutoRepair
)
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072  # TLS 1.2

function Say($m, $c = "Gray") { Write-Host $m -ForegroundColor $c }
$base = Join-Path $env:APPDATA "Vencord"
$rel  = "https://github.com/$Repo/releases/download/build"
$upd  = Join-Path $base "update-desktop.ps1"
$exe  = Join-Path $base "VencordInstallerCli.exe"
$map  = @{ "Discord" = "stable"; "DiscordPTB" = "ptb"; "DiscordCanary" = "canary" }

Say "== Vencord (modular) for Discord desktop ==" Cyan
Say "Source: $rel`n"
try {
    New-Item -ItemType Directory -Force -Path (Join-Path $base "dist") | Out-Null

    # 1) Discord has to be closed while it is patched
    $running = Get-Process -Name "Discord*" -ErrorAction SilentlyContinue
    if ($running) {
        $a = Read-Host "Discord is running and must be closed first. Close it now? (Y/N)"
        if ($a -notmatch '^[Yy]') { Say "Cancelled. Close Discord and run this again." Yellow; return }
        $running | Stop-Process -Force
        Start-Sleep -Seconds 3
    }

    # 2) the update script, then the Vencord files (the update script is also what the scheduled task runs)
    Say "[1/4] Downloading Vencord files..."
    Invoke-WebRequest -Uri "$rel/update-desktop.ps1" -OutFile $upd -UseBasicParsing
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $upd -Repo $Repo -Force -NoRepair
    if ($LASTEXITCODE -ne 0) { throw "Could not download the Vencord files. Is the build release at $rel published? (see the Actions tab)" }

    # 3) the official installer patches Discord so it loads %APPDATA%\Vencord\dist\patcher.js
    Say "[2/4] Downloading the official Vencord installer..."
    Invoke-WebRequest -Uri "https://github.com/Vencord/Installer/releases/latest/download/VencordInstallerCli.exe" -OutFile $exe -UseBasicParsing
    Say "[3/4] Patching Discord ($Branch)..."
    $env:VENCORD_DEV_INSTALL = "1"   # = use the files already in %APPDATA%\Vencord\dist, do not download the official ones
    & $exe -install -branch $Branch
    if ($LASTEXITCODE -ne 0) { throw "The installer reported a problem (see its messages above)." }

    # remember which Discords are patched (for the automatic re-patch after Discord updates)
    $targets = @()
    foreach ($name in $map.Keys) {
        $root = Join-Path $env:LOCALAPPDATA $name
        if (-not (Test-Path $root)) { continue }
        $latest = Get-ChildItem $root -Directory -Filter "app-*" | Sort-Object { try { [version]($_.Name -replace '^app-', '') } catch { [version]"0.0" } } -Descending | Select-Object -First 1
        if ($latest -and (Test-Path (Join-Path $latest.FullName "resources\_app.asar"))) { $targets += $name }
    }
    Set-Content -Path (Join-Path $base "desktop-targets.txt") -Value $targets

    # 4) automatic updates
    if ($NoAutoUpdate) {
        Say "[4/4] Automatic updates skipped (run update-desktop.ps1 yourself)."
    } else {
        Say "[4/4] Setting up automatic updates..."
        try {
            $argLine = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$upd`" -Repo $Repo" + $(if ($NoAutoRepair) { " -NoRepair" } else { "" })
            $user = "$env:USERDOMAIN\$env:USERNAME"
            $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argLine
            $t1 = New-ScheduledTaskTrigger -AtLogOn -User $user
            $t2 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(10) -RepetitionInterval (New-TimeSpan -Hours 6) -RepetitionDuration (New-TimeSpan -Days 3650)
            $set = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
            $pri = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
            Register-ScheduledTask -TaskName "Vencord Modular Update" -Action $action -Trigger @($t1, $t2) -Settings $set -Principal $pri -Force | Out-Null
            Say "      Task 'Vencord Modular Update' created: checks at sign-in and every 6 hours." Green
        } catch {
            Say "      Could not create the scheduled task: $($_.Exception.Message)" Yellow
            Say "      Updates still work: run  $upd  by hand whenever you like." Yellow
        }
    }

    Say "`nDone. Open Discord, then go to Settings > Plugins > ModuleLoader." Green
    Say "Your modules are NOT shared with the browser version: import them again under ModuleLoader (AntiCheatHelper comes built in)."
} catch {
    Say "`nSomething went wrong: $($_.Exception.Message)" Red
}
