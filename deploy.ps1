# Chovy Store Deploy Script
param([string]$Msg = 'auto deploy')
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

$gitExe = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $gitExe) { $gitExe = 'C:\Program Files\Git\cmd\git.exe' }
if (-not (Test-Path -LiteralPath $gitExe -PathType Leaf)) { throw 'Git not found' }

$nodeDir = 'C:\Program Files\nodejs'
if (Test-Path -LiteralPath (Join-Path $nodeDir 'node.exe')) { $env:PATH = "$nodeDir;$env:PATH" }

$wrangler = (Get-Command wrangler -ErrorAction SilentlyContinue).Source
if (-not $wrangler) { $wrangler = Join-Path $env:APPDATA 'npm\wrangler.cmd' }
if (-not (Test-Path -LiteralPath $wrangler -PathType Leaf)) { throw 'Wrangler not found' }

Set-Location $root
if (-not (Test-Path -LiteralPath (Join-Path $root '.git') -PathType Container)) { throw 'No .git' }

$sshKey = Join-Path $env:USERPROFILE '.ssh\id_ed25519'
if (Test-Path -LiteralPath $sshKey -PathType Leaf) {
  $env:GIT_SSH_COMMAND = "ssh -i `"$($sshKey.Replace('\','/'))`" -o StrictHostKeyChecking=accept-new"
} else {
  $env:GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
}
$env:CLOUDFLARE_ACCOUNT_ID = 'fd4e5a95a6cc060573021718c41ac14d'
$tokenFile = Join-Path $root '.cf-token'
if (-not $env:CLOUDFLARE_API_TOKEN -and (Test-Path -LiteralPath $tokenFile -PathType Leaf)) {
  $env:CLOUDFLARE_API_TOKEN = (Get-Content -LiteralPath $tokenFile -Raw).Trim()
  Write-Host 'Token loaded from .cf-token' -ForegroundColor DarkGreen
}
if (-not $env:CLOUDFLARE_API_TOKEN) { Write-Host 'WARN: no token' -ForegroundColor DarkYellow }

$today = (Get-Date).ToString('yyyy-MM-dd')
Write-Host '=== Chovy Store Deploy ===' -ForegroundColor Cyan

# --- 1. snapshot ---
$backupRoot = 'E:\AI-Work\version-backups\site'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$snapshot = Join-Path $backupRoot $stamp
New-Item -ItemType Directory -Force -Path $snapshot | Out-Null
foreach ($f in @('index.html', 'apps.js', '_worker.js', 'deploy.ps1')) {
  $src = Join-Path $root $f
  if (Test-Path -LiteralPath $src) { Copy-Item -LiteralPath $src -Destination $snapshot -Force }
}
Write-Host "snapshot: $snapshot" -ForegroundColor Green
Get-ChildItem -LiteralPath $backupRoot -Directory | Sort-Object Name -Descending | Select-Object -Skip 12 |
  ForEach-Object { Remove-Item -LiteralPath $_.FullName -Recurse -Force }

# --- 2. sanity check ---
$appsContent = [System.IO.File]::ReadAllText((Join-Path $root 'apps.js'))
$ids = [regex]::Matches($appsContent, 'id:\s*"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
Write-Host "apps: $($ids.Count)" -ForegroundColor Yellow
if ($ids.Count -lt 10) { throw 'apps.js empty' }

# --- 3. bump cache-buster ---
$indexPath = Join-Path $root 'index.html'
$content = [System.IO.File]::ReadAllText($indexPath)
$m = [regex]::Match($content, 'apps\.js\?v=(\d+)')
if (-not $m.Success) { throw 'index.html missing apps.js?v=N' }
$oldVer = [int]$m.Groups[1].Value
$newVer = $oldVer + 1
$content = $content.Replace("apps.js?v=$oldVer", "apps.js?v=$newVer")
# bump all src/href .js .css refs with ?v=N
$pattern = '(src|href)="([^"\s]+\.(js|css))\?v=(\d+)"'
$allRefs = [regex]::Matches($content, $pattern)
foreach ($ref in $allRefs) {
  $full = $ref.Value
  $prefix = $ref.Groups[1].Value
  $name = $ref.Groups[2].Value
  $replacement = "$prefix=$name?v=$newVer`""
  $content = $content.Replace($full, $replacement)
}
[System.IO.File]::WriteAllText($indexPath, $content, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "cache-buster: v$oldVer -> v$newVer" -ForegroundColor Green

# --- 4. git ---
Write-Host '--- git add / commit / push ---' -ForegroundColor Yellow
& $gitExe add -A | Out-Null
& $gitExe commit -m "[$today] $Msg (v$newVer)" | Out-Null
& $gitExe push origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: git push' -ForegroundColor Red; exit 1 }

# --- 5. deploy triple domains ---
Write-Host '--- Cloudflare Pages deploy ---' -ForegroundColor Yellow
foreach ($proj in @('chovy', 'ah0', 'zzamdh')) {
  Write-Host "  -> $proj" -ForegroundColor DarkCyan
  & $wrangler pages deploy . --project-name=$proj --branch=main
  if ($LASTEXITCODE -ne 0) { Write-Host "FAIL: $proj" -ForegroundColor Red; exit 1 }
}

# --- 6. verify live ---
Write-Host '--- live verify ---' -ForegroundColor Yellow
Start-Sleep -Seconds 3
foreach ($host_ in @('https://chovy.cc.cd/', 'https://ah0.cc.cd/', 'https://zzamdh.cc.cd/')) {
  try {
    $ProgressPreference = 'SilentlyContinue'
    $r = Invoke-WebRequest -Uri ($host_ + '?t=' + $stamp) -UseBasicParsing -TimeoutSec 30
    $liveVer = [regex]::Match($r.Content, 'apps\.js\?v=(\d+)').Groups[1].Value
    if ($liveVer -eq "$newVer") { Write-Host "  $host_ v$liveVer OK" -ForegroundColor Green }
    else { Write-Host "  $host_ v$liveVer (expect v$newVer)" -ForegroundColor DarkYellow }
  } catch { Write-Host "  $host_ skip: $($_.Exception.Message)" -ForegroundColor DarkYellow }
}
Write-Host '=== Done! Ctrl+Shift+R ===' -ForegroundColor Green