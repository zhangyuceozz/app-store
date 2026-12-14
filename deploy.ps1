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
if (-not $env:CLOUDFLARE_API_TOKEN) { throw 'CLOUDFLARE_API_TOKEN missing — put token in .cf-token file or env var' }

$today = (Get-Date).ToString('yyyy-MM-dd')
Write-Host '=== Chovy Store Deploy (zzamdh only) ===' -ForegroundColor Cyan

# ========== 1. 校验（必须过） ==========
Write-Host '--- preflight check ---' -ForegroundColor Yellow
$check = Join-Path $root 'check.ps1'
if (Test-Path $check) {
  & powershell -ExecutionPolicy Bypass -File $check -Root $root
  if ($LASTEXITCODE -ne 0) { Write-Host 'PREFLIGHT FAILED - abort' -ForegroundColor Red; exit 1 }
} else { Write-Host 'check.ps1 missing, skipping validation' -ForegroundColor DarkYellow }

# ========== 2. 快照 ==========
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

# ========== 3. content-hash 版本号（文件 MD5 前 6 位） ==========
# 核心思路：apps.js 内容没变 → hash 不变 → 版本号不变 → 浏览器继续命中本地缓存
# 内容变了 → hash 变 → 版本号变 → 浏览器自动拉新
function Get-Hash($path) {
  $md5 = [System.Security.Cryptography.MD5]::Create()
  $stream = [System.IO.File]::OpenRead($path)
  try {
    $bytes = $md5.ComputeHash($stream)
    return ($bytes | ForEach-Object { $_.ToString('x2') }) -join ''
  } finally { $stream.Dispose(); $md5.Dispose() }
}

$indexPath = Join-Path $root 'index.html'
# 永远显式 UTF8 读/写，不让 PS5 按系统代码页（GBK）猜
$utf8 = [System.Text.Encoding]::UTF8
$utf8Bom = New-Object System.Text.UTF8Encoding($true)
$content = [System.IO.File]::ReadAllText($indexPath, $utf8)

# 对每个已知外部资源算一次当前 hash
$refs = @('apps.js','elastic-brand.js','glare-hover.js','profile-card.js','profile-card.css','favicon.ico')
foreach ($name in $refs) {
  $fpath = Join-Path $root $name
  if (-not (Test-Path $fpath)) { continue }
  $hash = (Get-Hash $fpath).Substring(0, 6)
  # 安全做法：先找旧版本号，再用 String.Replace（避免 regex 替换串里 $ 被 regex 引擎吃）
  $pattern = [regex]::Escape($name) + '\?v=[a-f0-9]+'
  $m = [regex]::Match($content, $pattern)
  if ($m.Success) {
    $old = $m.Value
    $new = "$name?v=$hash"
    $content = $content.Replace($old, $new)
  }
}
[System.IO.File]::WriteAllText($indexPath, $content, $utf8Bom)

# 显示当前版本
$m = [regex]::Match($content, 'apps\.js\?v=([a-f0-9]{6})')
$ver = if ($m.Success) { $m.Groups[1].Value } else { 'unknown' }
Write-Host "content-hash version: $ver" -ForegroundColor Green

# ========== 4. git ==========
Write-Host '--- git add / commit / push ---' -ForegroundColor Yellow
& $gitExe add -A | Out-Null
$gitStatus = & $gitExe status --porcelain 2>$null
if ($LASTEXITCODE -ne 0 -or -not $gitStatus) {
  Write-Host 'Nothing changed, skip commit' -ForegroundColor DarkYellow
} else {
  & $gitExe commit -m "[$today] $Msg (v$ver)" | Out-Null
  & $gitExe push origin main
  if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: git push' -ForegroundColor Red; exit 1 }
}

# ========== 5. deploy zzamdh ==========
Write-Host '--- Cloudflare Pages deploy (zzamdh only) ---' -ForegroundColor Yellow
& $wrangler pages deploy . --project-name=zzamdh --branch=main
if ($LASTEXITCODE -ne 0) { Write-Host 'FAIL: zzamdh' -ForegroundColor Red; exit 1 }

# ========== 6. verify ==========
Write-Host '--- live verify ---' -ForegroundColor Yellow
Start-Sleep -Seconds 3
$ProgressPreference = 'SilentlyContinue'
try {
  $r = Invoke-WebRequest -Uri ("https://zzamdh.cc.cd/?t=" + $stamp) -UseBasicParsing -TimeoutSec 15
  $liveHash = [regex]::Match($r.Content, 'apps\.js\?v=([a-f0-9]{6})').Groups[1].Value
  if ($liveHash -eq $ver) { Write-Host "  https://zzamdh.cc.cd/ v$ver OK" -ForegroundColor Green }
  else { Write-Host "  https://zzamdh.cc.cd/ v$liveHash (expect v$ver)" -ForegroundColor DarkYellow }
} catch { Write-Host "  skip: $($_.Exception.Message)" -ForegroundColor DarkYellow }
Write-Host '=== Done! Ctrl+Shift+R ===' -ForegroundColor Green
