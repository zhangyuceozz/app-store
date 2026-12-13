# Chovy Store Deploy Script
# Usage:
#   set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID env vars first
#   powershell -ExecutionPolicy Bypass -File deploy.ps1 -Msg "your message"
param([string]$Msg = 'auto deploy')
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$gitExe = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $gitExe) { $gitExe = 'C:\Program Files\Git\cmd\git.exe' }
if (-not (Test-Path -LiteralPath $gitExe -PathType Leaf)) { throw 'Git executable not found' }
$wrangler = (Get-Command wrangler -ErrorAction SilentlyContinue).Source
if (-not $wrangler) { $wrangler = Join-Path $env:APPDATA 'npm\wrangler.cmd' }
if (-not (Test-Path -LiteralPath $wrangler -PathType Leaf)) { throw 'Wrangler executable not found' }
Set-Location $root
if (-not (Test-Path -LiteralPath (Join-Path $root '.git') -PathType Container)) { throw 'Git metadata is missing. Restore the repository before running deployment.' }
$sshKey = Join-Path $env:USERPROFILE '.ssh\id_ed25519'
if (Test-Path -LiteralPath $sshKey -PathType Leaf) {
  $sshKeyForward = $sshKey.Replace('\', '/')
  $env:GIT_SSH_COMMAND = "ssh -i `"$sshKeyForward`" -o StrictHostKeyChecking=accept-new"
} else {
  $env:GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
}
$env:CLOUDFLARE_ACCOUNT_ID = "fd4e5a95a6cc060573021718c41ac14d"
if (-not $env:CLOUDFLARE_API_TOKEN) {
  Write-Host 'Note: CLOUDFLARE_API_TOKEN not set, relying on wrangler --device OAuth login' -ForegroundColor DarkYellow
}
if (-not $env:CLOUDFLARE_ACCOUNT_ID) {
  Write-Host 'FAIL: set CLOUDFLARE_ACCOUNT_ID first' -ForegroundColor Red; exit 1
}
$index = Join-Path $root 'index.html'
$lines = [System.IO.File]::ReadAllLines($index)
Write-Host '=== Chovy Store Deploy ===' -ForegroundColor Cyan
# Find SPLASH_LOG
$s = -1; $e = -1
for ($i = 0; $i -lt $lines.Length; $i++) {
  if ($lines[$i] -match '^\s*(?:var|const|let)\s+SPLASH_LOG\s*=\s*\[$') { $s = $i; break }
}
if ($s -lt 0) { Write-Host 'FAIL: SPLASH_LOG start not found' -ForegroundColor Red; exit 1 }
for ($i = $s + 1; $i -lt $lines.Length; $i++) {
  if ($lines[$i] -match '^\s*\];\s*$') { $e = $i; break }
}
if ($e -lt 0) { Write-Host 'FAIL: SPLASH_LOG closing not found' -ForegroundColor Red; exit 1 }
# Parse entries: { appId: "xxx", date: "yyyy-MM-dd" }
$entries = @()
for ($i = $s + 1; $i -lt $e; $i++) {
  $line = $lines[$i]
  if ($line -match 'appId:\s*"([^"]+)"') {
    $id = $Matches[1]
    $d = if ($line -match 'date:\s*"([^"]+)"') { $Matches[1] } else { '???' }
    $entries += [pscustomobject]@{ AppId = $id; Date = $d }
  }
}
Write-Host "
Local SPLASH_LOG ($($entries.Count) items):" -ForegroundColor Yellow
$entries | ForEach-Object { Write-Host "  [$($_.Date)] $($_.AppId)" }
# Validate
$today = (Get-Date).ToString('yyyy-MM-dd')
$fail = $false
if ($entries.Count -lt 5) {
  Write-Host "FAIL: need at least 5 entries, got $($entries.Count)" -ForegroundColor Red; $fail = $true
}
$appsContent = [System.IO.File]::ReadAllText((Join-Path $root 'apps.js'))
$unknown = $entries | Where-Object { $appsContent -notmatch ('id:\s*"' + [regex]::Escape($_.AppId) + '"') }
if ($unknown) {
  Write-Host "FAIL: SPLASH_LOG references unknown appId" -ForegroundColor Red
  $unknown | ForEach-Object { Write-Host "  - $($_.AppId)" }
  $fail = $true
}
if ($fail) { Write-Host 'Fix SPLASH_LOG manually then rerun.' -ForegroundColor Red; exit 1 }
$latest = $entries[0]
if ($latest.Date -ne $today) { Write-Host "WARN: latest date $($latest.Date) != today $today" -ForegroundColor DarkYellow }
# Bump cache-buster
$content = [System.IO.File]::ReadAllText($index)
$m = [regex]::Match($content, 'apps\.js\?v=(\d+)')
$oldVer = [int]$m.Groups[1].Value
$newVer = $oldVer + 1
$content = $content.Replace("apps.js?v=$oldVer", "apps.js?v=$newVer")
[System.IO.File]::WriteAllText($index, $content)
Write-Host "
cache-buster: v$oldVer -> v$newVer" -ForegroundColor Green
# Git
Write-Host "
--- git add + commit + push ---" -ForegroundColor Yellow
& $gitExe add -A | Out-Null
& $gitExe commit -m "[$today] $Msg (v$newVer)" | Out-Null
& $gitExe push origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: git push' -ForegroundColor Red; exit 1 }
# Dual deploy
Write-Host "
--- Cloudflare Pages deploy ---" -ForegroundColor Yellow
& $wrangler pages deploy . --project-name=chovy --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: chovy' -ForegroundColor Red; exit 1 }
& $wrangler pages deploy . --project-name=ah0 --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: ah0' -ForegroundColor Red; exit 1 }
# Verify live
Write-Host "
--- Live verify ---" -ForegroundColor Yellow
Start-Sleep -Seconds 3
try {
  $ProgressPreference = 'SilentlyContinue'
  $r = Invoke-WebRequest -Uri 'https://chovy.cc.cd/' -UseBasicParsing -Headers @{ 'Cache-Control' = 'no-cache' }
  $c = $r.Content
  $m2 = [regex]::Match($c, 'apps\.js\?v=(\d+)')
  $liveVer = $m2.Groups[1].Value
  Write-Host "  Live cache-buster: v$liveVer (expect v$newVer)" -ForegroundColor 
  $textOk = $c -match [regex]::Escape($latest.Text)
  Write-Host "  Live has latest entry: " -ForegroundColor 
} catch { Write-Host '  Live verify skipped' -ForegroundColor DarkYellow }
Write-Host "
=== Done! Close old tab -> new tab -> Ctrl+Shift+R ===" -ForegroundColor Green