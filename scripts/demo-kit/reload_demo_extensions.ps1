<#
.SYNOPSIS
  SE08 Content Kit (v1.5.5) — Browser Profile Audit, Unpacked Sync & Extension Reload Helper.
.DESCRIPTION
  1. Scans all %LOCALAPPDATA%\BrandHub* demo profile roots and standard Chrome/Edge/Brave User Data
     directories to report every profile where "FPTU Campaign Content Kit" is installed.
  2. If any profile or local %LOCALAPPDATA%\BrandHubDualMachine*\BrandHubDemoKit* folder points to a
     separate unpacked copy on disk, syncs all extension files from canonical brandhub-demo-extension.
  3. Touches manifest.json timestamp and triggers reload via active Chromium remote-debugging ports
     (if open) and reports live browser + DB Helper (:3998) status.
#>
[CmdletBinding()]
param(
    [int[]]$DebugPorts = @(9222, 9223, 9224, 9225, 9229)
)

$ErrorActionPreference = "Stop"

$CanonicalExtDir = (Resolve-Path (Join-Path $PSScriptRoot "brandhub-demo-extension")).Path
$ManifestPath = Join-Path $CanonicalExtDir "manifest.json"

if (-not (Test-Path $ManifestPath)) {
    Write-Error "Khong tim thay manifest.json tai: $ManifestPath"
    exit 1
}

$ManifestJson = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$TargetVersion = [string]$ManifestJson.version

Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "  SE08 CONTENT KIT RELOAD & PROFILE SYNC HELPER (v$TargetVersion)" -ForegroundColor Cyan
Write-Host "  Canonical Source : $CanonicalExtDir" -ForegroundColor Gray
Write-Host "================================================================================" -ForegroundColor Cyan

function Normalize-PathSafe([string]$RawPath) {
    if ([string]::IsNullOrWhiteSpace($RawPath)) { return "" }
    try {
        return [System.IO.Path]::GetFullPath($RawPath).TrimEnd('\', '/')
    } catch {
        return $RawPath.TrimEnd('\', '/')
    }
}

$CanonicalNorm = Normalize-PathSafe $CanonicalExtDir

# 1. Discover all Chromium User Data roots
$CandidateRoots = [System.Collections.Generic.List[PSCustomObject]]::new()

Get-ChildItem -Path "$env:LOCALAPPDATA\BrandHub*" -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.Name -match "Backup") { return }
    # Check if this directory itself is a User Data dir (contains Default) or a parent of role User Data dirs
    if (Test-Path (Join-Path $_.FullName "Default")) {
        $CandidateRoots.Add([PSCustomObject]@{ Group = $_.Name; RoleProfile = $_.Name; UserDataDir = $_.FullName })
    } else {
        Get-ChildItem -LiteralPath $_.FullName -Directory -ErrorAction SilentlyContinue | ForEach-Object {
            if (Test-Path (Join-Path $_.FullName "Default")) {
                $CandidateRoots.Add([PSCustomObject]@{ Group = $_.Parent.Name; RoleProfile = $_.Name; UserDataDir = $_.FullName })
            }
        }
    }
}

$StandardBrowsers = @(
    @{ Group = "System Chrome"; RoleProfile = "Chrome User Data"; Path = "$env:LOCALAPPDATA\Google\Chrome\User Data" },
    @{ Group = "System Edge";   RoleProfile = "Edge User Data";   Path = "$env:LOCALAPPDATA\Microsoft\Edge\User Data" },
    @{ Group = "System Brave";  RoleProfile = "Brave User Data";  Path = "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\User Data" }
)
foreach ($b in $StandardBrowsers) {
    if (Test-Path $b.Path) {
        $CandidateRoots.Add([PSCustomObject]@{ Group = $b.Group; RoleProfile = $b.RoleProfile; UserDataDir = $b.Path })
    }
}

# 2. Inspect Secure Preferences / Preferences in each profile sub-directory
$InstalledRecords = [System.Collections.Generic.List[PSCustomObject]]::new()
$ExternalDirsToSync = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)

foreach ($root in $CandidateRoots) {
    $subProfiles = @()
    $defaultDir = Join-Path $root.UserDataDir "Default"
    if (Test-Path $defaultDir) { $subProfiles += Get-Item -LiteralPath $defaultDir }
    $subProfiles += Get-ChildItem -LiteralPath $root.UserDataDir -Directory -Filter "Profile *" -ErrorAction SilentlyContinue

    foreach ($profDir in $subProfiles) {
        $foundInProfile = @{}
        foreach ($prefName in @("Secure Preferences", "Preferences")) {
            $prefFile = Join-Path $profDir.FullName $prefName
            if (-not (Test-Path -LiteralPath $prefFile)) { continue }
            try {
                $rawText = Get-Content -LiteralPath $prefFile -Raw -Encoding UTF8 -ErrorAction Stop
                if ($rawText -notmatch "FPTU Campaign Content Kit|content-kit@se08digital|brandhub-demo-extension|BrandHubDemoKit") {
                    continue
                }
                $json = $rawText | ConvertFrom-Json -ErrorAction Stop
                $settingsObj = $json.extensions.settings
                if (-not $settingsObj) { continue }
                foreach ($prop in $settingsObj.PSObject.Properties) {
                    $extId = $prop.Name
                    if ($foundInProfile.ContainsKey($extId)) { continue }
                    $val = $prop.Value
                    $extPath = [string]($val.path)
                    $mName = [string]($val.manifest.name)
                    $mShort = [string]($val.manifest.short_name)
                    $mVer = [string]($val.manifest.version)

                    $isKit = ($mName -eq "FPTU Campaign Content Kit") -or
                             ($mShort -eq "Content Kit") -or
                             ($extPath -match "brandhub-demo-extension|BrandHubDemoKit")
                    if (-not $isKit) { continue }

                    $normExtPath = Normalize-PathSafe $extPath
                    $pathStatus = if ([string]::IsNullOrWhiteSpace($normExtPath)) {
                        "NO_PATH"
                    } elseif ($normExtPath -ieq $CanonicalNorm) {
                        "CANONICAL"
                    } elseif (Test-Path -LiteralPath $normExtPath) {
                        [void]$ExternalDirsToSync.Add($normExtPath)
                        "EXTERNAL_COPY"
                    } else {
                        "MISSING_ON_DISK"
                    }

                    $liveDiskVer = $mVer
                    if ($normExtPath -and (Test-Path (Join-Path $normExtPath "manifest.json"))) {
                        try {
                            $diskMf = Get-Content -LiteralPath (Join-Path $normExtPath "manifest.json") -Raw -Encoding UTF8 | ConvertFrom-Json
                            $liveDiskVer = [string]$diskMf.version
                        } catch {}
                    }

                    $record = [PSCustomObject]@{
                        Group         = $root.Group
                        Profile       = "$($root.RoleProfile)\$($profDir.Name)"
                        ExtensionId   = $extId
                        CachedVersion = if ($mVer) { $mVer } else { "-" }
                        DiskVersion   = if ($liveDiskVer) { $liveDiskVer } else { "-" }
                        SourceState   = $pathStatus
                        Path          = $normExtPath
                    }
                    $foundInProfile[$extId] = $record
                    $InstalledRecords.Add($record)
                }
            } catch {
                # Ignore locked/corrupt preference files gracefully
            }
        }
    }
}

# Also check standalone unpacked copies under %LOCALAPPDATA%\BrandHubDualMachine*\BrandHubDemoKit*
Get-ChildItem -Path "$env:LOCALAPPDATA\BrandHubDualMachine*" -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    Get-ChildItem -LiteralPath $_.FullName -Directory -Filter "BrandHubDemoKit*" -ErrorAction SilentlyContinue | ForEach-Object {
        $normStand = Normalize-PathSafe $_.FullName
        if ($normStand -and ($normStand -ine $CanonicalNorm) -and (Test-Path (Join-Path $normStand "manifest.json"))) {
            [void]$ExternalDirsToSync.Add($normStand)
        }
    }
}

# 3. Sync any external unpacked copies to match canonical v1.5.5
$SyncedCount = 0
foreach ($extCopyDir in $ExternalDirsToSync) {
    if ($extCopyDir -ieq $CanonicalNorm) { continue }
    if ($extCopyDir -match "Backup") { continue }
    Write-Host "[SYNC] Updating external unpacked copy: $extCopyDir" -ForegroundColor Yellow
    foreach ($sub in @("manifest.json", "background.js", "bridge", "content", "icons", "popup", "shared")) {
        $srcItem = Join-Path $CanonicalExtDir $sub
        $dstItem = Join-Path $extCopyDir $sub
        if (Test-Path -LiteralPath $srcItem) {
            if ((Get-Item -LiteralPath $srcItem).PSIsContainer) {
                if (-not (Test-Path -LiteralPath $dstItem)) {
                    New-Item -ItemType Directory -Path $dstItem -Force | Out-Null
                }
                Copy-Item -Path (Join-Path $srcItem "*") -Destination $dstItem -Recurse -Force
            } else {
                Copy-Item -LiteralPath $srcItem -Destination $dstItem -Force
            }
        }
    }
    $copyManifest = Join-Path $extCopyDir "manifest.json"
    if (Test-Path -LiteralPath $copyManifest) {
        (Get-Item -LiteralPath $copyManifest).LastWriteTime = Get-Date
    }
    $SyncedCount++
}

# 4. Touch canonical manifest.json & scripts timestamps
$NowStamp = Get-Date
(Get-Item -LiteralPath $ManifestPath).LastWriteTime = $NowStamp
foreach ($relJs in @("background.js", "shared\demoPresets.js", "bridge\pageFillers.js", "content\inTabAssistant.js", "popup\popup.js")) {
    $jsFile = Join-Path $CanonicalExtDir $relJs
    if (Test-Path -LiteralPath $jsFile) {
        (Get-Item -LiteralPath $jsFile).LastWriteTime = $NowStamp
    }
}
Write-Host "[TOUCH] Updated manifest.json & bundle timestamps to $($NowStamp.ToString('yyyy-MM-dd HH:mm:ss')) (v$TargetVersion)." -ForegroundColor Green

# 5. Report all profiles with SE08 Content Kit installed
Write-Host ""
if ($InstalledRecords.Count -eq 0) {
    Write-Host "[PROFILES] Chua tim thay ho so nao nap san FPTU Campaign Content Kit." -ForegroundColor Yellow
} else {
    Write-Host "[PROFILES] Tim thay $($InstalledRecords.Count) ho so da cai SE08 Content Kit:" -ForegroundColor Green
    $InstalledRecords |
        Select-Object Group, Profile, ExtensionId, CachedVersion, DiskVersion, SourceState |
        Format-Table -AutoSize |
        Out-String |
        ForEach-Object { Write-Host $_.TrimEnd() }
}

if ($SyncedCount -gt 0) {
    Write-Host "[SYNC] Da dong bo $SyncedCount thu muc unpacked roi len v$TargetVersion." -ForegroundColor Green
} else {
    Write-Host "[SYNC] Tat ca ho so deu tro truc tiep ve Canonical Source (0 ban sao lech)." -ForegroundColor Green
}

# 6. Check active CDP Debug Ports & Local DB Helper (:3998)
function Invoke-CdpReload([string]$WebSocketUrl, [string]$Expression) {
    $ws = [System.Net.WebSockets.ClientWebSocket]::new()
    $cts = [System.Threading.CancellationTokenSource]::new(2500)
    try {
        $ws.ConnectAsync([Uri]$WebSocketUrl, $cts.Token).GetAwaiter().GetResult()
        $payload = @{
            id     = 1
            method = "Runtime.evaluate"
            params = @{ expression = $Expression; returnByValue = $true }
        } | ConvertTo-Json -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $seg = [System.ArraySegment[byte]]::new($bytes)
        $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).GetAwaiter().GetResult()
        Start-Sleep -Milliseconds 120
        return $true
    } catch {
        return $false
    } finally {
        $ws.Dispose()
        $cts.Dispose()
    }
}

$CdpTriggered = 0
foreach ($port in $DebugPorts) {
    try {
        $targets = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json/list" -TimeoutSec 1 -ErrorAction Stop
        if ($targets) {
            Write-Host "[CDP :$port] Phat hien trinh duyet mo cong debug $port ($($targets.Count) targets)." -ForegroundColor Cyan
            foreach ($t in $targets) {
                if ($t.webSocketDebuggerUrl -and ($t.url -match "^chrome-extension://|^edge-extension://")) {
                    if (Invoke-CdpReload -WebSocketUrl $t.webSocketDebuggerUrl -Expression "if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.reload) { chrome.runtime.reload(); }") {
                        $CdpTriggered++
                    }
                } elseif ($t.webSocketDebuggerUrl -and ($t.url -match "brandhub\.id\.vn|localhost:3000|127\.0\.0\.1:3000")) {
                    [void](Invoke-CdpReload -WebSocketUrl $t.webSocketDebuggerUrl -Expression "window.location.reload();")
                }
            }
        }
    } catch {
        # Port not listening — normal when launched without --remote-debugging-port
    }
}

$HelperOnline = $false
try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:3998/health" -TimeoutSec 1 -ErrorAction Stop
    if ($health -and $health.ok) { $HelperOnline = $true }
} catch {}

$RunningBrowsers = Get-Process -Name "chrome", "msedge", "brave" -ErrorAction SilentlyContinue |
    Group-Object -Property ProcessName |
    ForEach-Object { "$($_.Name)($($_.Count))" }
$BrowserStatusTxt = if ($RunningBrowsers) { $RunningBrowsers -join ", " } else { "Khong co trinh duyet dang mo" }

# 7. Auto-trigger live extension reload in running Chrome / Edge / Brave instances via ?autoreload=1
$CliAutoReloadCount = 0
$BrowserExeMap = @{
    "System Chrome" = @("chrome", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe")
    "System Edge"   = @("msedge", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
    "System Brave"  = @("brave",  "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe")
}

foreach ($grp in $BrowserExeMap.Keys) {
    $rec = $InstalledRecords | Where-Object { $_.Group -eq $grp -and $_.ExtensionId } | Select-Object -First 1
    if (-not $rec) { continue }
    $procName = $BrowserExeMap[$grp][0]
    $isOpen = Get-Process -Name $procName -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $isOpen) { continue }
    $exePath = $BrowserExeMap[$grp][1..2] | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if ($exePath) {
        try {
            $reloadUrl = "chrome-extension://$($rec.ExtensionId)/popup/popup.html?autoreload=1"
            Start-Process -FilePath $exePath -ArgumentList @($reloadUrl) | Out-Null
            $CliAutoReloadCount++
            Write-Host "[LIVE-RELOAD] Da kich hoat runtime.reload() tren $grp ($procName -> $($rec.ExtensionId))." -ForegroundColor Green
        } catch {}
    }
}

# Also check any open --user-data-dir=BrandHubDualMachine* browser processes
$DualProcs = Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='brave.exe' OR Name='msedge.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -notmatch '--type=' -and $_.CommandLine -match '--user-data-dir="([^"]*BrandHub[^"]*)"' }
foreach ($dp in $DualProcs) {
    if ($dp.CommandLine -match '--user-data-dir="([^"]*BrandHub[^"]*)"') {
        $udd = Normalize-PathSafe $Matches[1]
        $matchRec = $InstalledRecords | Where-Object { $udd -and $_.ExtensionId -and ($_.Path -ieq $CanonicalNorm) -and ($udd -match [regex]::Escape(($_.Profile -split '\\')[0])) } | Select-Object -First 1
        if ($matchRec -and $dp.ExecutablePath -and (Test-Path -LiteralPath $dp.ExecutablePath)) {
            try {
                $reloadUrl = "chrome-extension://$($matchRec.ExtensionId)/popup/popup.html?autoreload=1"
                Start-Process -FilePath $dp.ExecutablePath -ArgumentList @("--user-data-dir=`"$udd`"", $reloadUrl) | Out-Null
                $CliAutoReloadCount++
                Write-Host "[LIVE-RELOAD] Da kich hoat runtime.reload() tren ho so $($matchRec.Profile)." -ForegroundColor Green
            } catch {}
        }
    }
}

Write-Host ""
Write-Host "[STATUS] Trinh duyet dang chay : $BrowserStatusTxt" -ForegroundColor Gray
Write-Host "[STATUS] DB Helper (:3998)     : $(if ($HelperOnline) { 'ONLINE' } else { 'OFFLINE (chi can khi Seed 6 buoc cuc bo)' })" -ForegroundColor Gray
if ($CdpTriggered -gt 0 -or $CliAutoReloadCount -gt 0) {
    Write-Host "[RELOAD] Hoan tat reload truc tiep SE08 Content Kit v$TargetVersion tren $($CdpTriggered + $CliAutoReloadCount) trinh duyet dang mo!" -ForegroundColor Green
} else {
    Write-Host "[NEXT]   Trong cua so trinh duyet dang mo, bam popup BH -> '↻ Tai lai Extension & Tab (v$TargetVersion)'" -ForegroundColor Cyan
    Write-Host "         (hoac bam Reload ↻ tai chrome://extensions, brave://extensions, edge://extensions)." -ForegroundColor Cyan
}
Write-Host "================================================================================" -ForegroundColor Cyan
