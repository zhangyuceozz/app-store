# Chovy Store Deploy Script
# Usage:
#   powershell -ExecutionPolicy Bypass -File deploy.ps1 -Msg "your message"
# Automatically: snapshot -> bump cache-buster -> git push -> deploy chovy + ah0 + zzamdh -> verify live
param([string]$Msg = 'auto deploy')
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

$gitExe = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $gitExe) { $gitExe = 'C:\Program Files\Git\cmd\git.exe' }
if (-not (Test-Path -LiteralPath $gitExe -PathType Leaf)) { throw 'Git executable not found' }

# wrangler.cmd needs node on PATH
$nodeDir = 'C:\Program Files\nodejs'
if (Test-Path -LiteralPath (Join-Path $nodeDir 'node.exe')) { $env:PATH = "$nodeDir;$env:PATH" }

$wrangler = (Get-Command wrangler -ErrorAction SilentlyContinue).Source
if (-not $wrangler) { $wrangler = Join-Path $env:APPDATA 'npm\wrangler.cmd' }
if (-not (Test-Path -LiteralPath $wrangler -PathType Leaf)) { throw 'Wrangler executable not found' }

Set-Location $root
if (-not (Test-Path -LiteralPath (Join-Path $root '.git') -PathType Container)) { throw 'Git metadata is missing. Restore the repository first.' }

$sshKey = Join-Path $env:USERPROFILE '.ssh\id_ed25519'
if (Test-Path -LiteralPath $sshKey -PathType Leaf) {
  $sshKeyForward = $sshKey.Replace('\', '/')
  $env:GIT_SSH_COMMAND = "ssh -i `"$sshKeyForward`" -o StrictHostKeyChecking=accept-new"
} else {
  $env:GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
}
$env:CLOUDFLARE_ACCOUNT_ID = "fd4e5a95a6cc060573021718c41ac14d"
if (-not $env:CLOUDFLARE_API_TOKEN) {
  Write-Host 'Note: CLOUDFLARE_API_TOKEN not set, relying on wrangler OAuth login' -ForegroundColor DarkYellow
}

$today = (Get-Date).ToString('yyyy-MM-dd')
Write-Host '=== Chovy Store Deploy ===' -ForegroundColor Cyan

# ---------- 1. snapshot to USB before every deploy ----------
$backupRoot = 'E:\AI-Work\version-backups\site'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$snapshot = Join-Path $backupRoot $stamp
New-Item -ItemType Directory -Force -Path $snapshot | Out-Null
foreach ($f in @('index.html', 'apps.js', '_worker.js', 'deploy.ps1')) {
  $src = Join-Path $root $f
  if (Test-Path -LiteralPath $src) { Copy-Item -LiteralPath $src -Destination $snapshot -Force }
}
$pipeline = 'E:\AI-Work\video\promo\_pipeline.py'
if (Test-Path -LiteralPath $pipeline) { Copy-Item -LiteralPath $pipeline -Destination $snapshot -Force }
Write-Host "snapshot: $snapshot" -ForegroundColor Green
# keep the latest 12 snapshots only
Get-ChildItem -LiteralPath $backupRoot -Directory | Sort-Object Name -Descending | Select-Object -Skip 12 |
  ForEach-Object { Remove-Item -LiteralPath $_.FullName -Recurse -Force }

# ---------- 2. data sanity check ----------
$appsContent = [System.IO.File]::ReadAllText((Join-Path $root 'apps.js'))
$ids = [regex]::Matches($appsContent, 'id:\s*"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
Write-Host "apps in data: $($ids.Count)" -ForegroundColor Yellow
if ($ids.Count -lt 10) { throw 'apps.js looks empty, abort' }
$dates = [regex]::Matches($appsContent, 'date:\s*"(\d{4}-\d{2}-\d{2})"') | ForEach-Object { $_.Groups[1].Value }
$latestDate = ($dates | Sort-Object -Descending | Select-Object -First 1)
if ($latestDate -ne $today) {
  Write-Host "WARN: newest app date $latestDate is not today ($today)" -ForegroundColor DarkYellow
}

# ---------- 3. bump cache-buster ----------
$indexPath = Join-Path $root 'index.html'
$content = [System.IO.File]::ReadAllText($indexPath)
$m = [regex]::Match($content, 'apps\.js\?v=(\d+)')
if (-not $m.Success) { throw 'cache-buster pattern apps.js?v=N missing in index.html' }
$oldVer = [int]$m.Groups[1].Value
$newVer = $oldVer + 1
# apps.js 版本号递增
$content = $content.Replace("apps.js?v=$oldVer", "apps.js?v=$newVer")
# 同时 bump 所有其他外部 JS/CSS 的 ?v= 版本 — 抓 src="xxx.js?v=N" 和 href="xxx.css?v=N"
$allRefs = [regex]::Matches($content, '(src|href)="([^"\s]+)\.(js|css)\?v=(\d+)"')
foreach ($ref in $allRefs) {
  $oldRef = $ref.Value
  $name = $ref.Groups[2].Value
  $ext = $ref.Groups[3].Value
  $newRef = "$($ref.Groups[1].Value)=$name.$ext?v=$newVer"
  if ($oldRef.Length -gt 0 -and $oldRef -ne $newRef) {
    $content = $content.Replace($oldRef, $newRef)
  }
}
[System.IO.File]::WriteAllText($indexPath, $content, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "cache-buster: v$oldVer -> v$newVer (apps.js + all .js/.css refs)" -ForegroundColor Green

# ---------- 4. git ----------
Write-Host '--- git add / commit / push ---' -ForegroundColor Yellow
& $gitExe add -A | Out-Null
& $gitExe commit -m "[$today] $Msg (v$newVer)" | Out-Null
& $gitExe push origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: git push' -ForegroundColor Red; exit 1 }

# ---------- 5. deploy triple domains ----------
Write-Host '--- Cloudflare Pages deploy ---' -ForegroundColor Yellow
& $wrangler pages deploy . --project-name=chovy --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: chovy' -ForegroundColor Red; exit 1 }
& $wrangler pages deploy . --project-name=ah0 --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: ah0' -ForegroundColor Red; exit 1 }
& $wrangler pages deploy . --project-name=zzamdh --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: zzamdh (project may not exist yet — create in CF Dashboard)' -ForegroundColor Red; exit 1 }

# ---------- 6. verify live ----------
Write-Host '--- live verify ---' -ForegroundColor Yellow
Start-Sleep -Seconds 3
$ok = $true
foreach ($host_ in @('https://chovy.cc.cd/', 'https://ah0.cc.cd/', 'https://zzamdh.cc.cd/')) {
  try {
    $ProgressPreference = 'SilentlyContinue'
    $r = Invoke-WebRequest -Uri ($host_ + '?t=' + $stamp) -UseBasicParsing -TimeoutSec 30
    $liveVer = [regex]::Match($r.Content, 'apps\.js\?v=(\d+)').Groups[1].Value
    if ($liveVer -eq "$newVer") {
      Write-Host "  $host_ v$liveVer OK" -ForegroundColor Green
    } else {
      Write-Host "  $host_ v$liveVer (expect v$newVer)" -ForegroundColor DarkYellow
    }
  } catch {
    Write-Host "  $host_ verify skipped: $($_.Exception.Message)" -ForegroundColor DarkYellow
    $ok = $false
  }
}
if (-not $ok) { Write-Host 'live verify incomplete' -ForegroundColor DarkYellow }
Write-Host '=== Done! Reopen tab and press Ctrl+Shift+R ===' -ForegroundColor Green
