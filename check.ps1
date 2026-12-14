param([string]$Root = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
$fail = $false
$t0 = Get-Date

function Check($label, [bool]$ok, $detail) {
  if ($ok) { Write-Host "  OK  $label" -ForegroundColor Green }
  else { Write-Host "  FAIL $label - $detail" -ForegroundColor Red; $script:fail = $true }
}

$idx = Join-Path $Root 'index.html'
$apps = Join-Path $Root 'apps.js'
$worker = Join-Path $Root '_worker.js'
Check "index.html exists" (Test-Path $idx)
Check "apps.js exists" (Test-Path $apps)
Check "_worker.js exists" (Test-Path $worker)

$c = [System.IO.File]::ReadAllText($idx, [System.Text.Encoding]::UTF8)
$m = [regex]::Match($c, 'apps\.js\?v=([a-f0-9]+)')
Check "apps.js?v=N present in index.html" $m.Success
$ver = if ($m.Success) { $m.Groups[1].Value } else { 'N/A' }
Write-Host "      version: $ver" -ForegroundColor DarkGray

$knownRefs = @('elastic-brand.js','glare-hover.js','profile-card.js','profile-card.css','favicon.ico')
foreach ($name in $knownRefs) {
  $escaped = [regex]::Escape($name)
  $ok = $c -match ($escaped + '\?v=[a-f0-9]+')
  Check "refs: $name?v=N" $ok
}

$ac = [System.IO.File]::ReadAllText($apps, [System.Text.Encoding]::UTF8)
$ids = [regex]::Matches($ac, 'id:\s*"([^"]+)"')
Check "apps.js id count >= 10" ($ids.Count -ge 10) "found $($ids.Count)"

$wc = [System.IO.File]::ReadAllText($worker, [System.Text.Encoding]::UTF8)
$entryCount = ([regex]::Matches($wc, '"[^"\s]+\.(exe|msi|dmg|zip|tar\.gz|apk|js|AppImage|epub|pdf|html|apkg)"\s*:')).Count
Check "_worker.js MAP entries > 0" ($entryCount -gt 0) "found $entryCount"

$node = 'C:\Program Files\nodejs\node.exe'
if (Test-Path $node) {
  & $node --check $worker 2>&1 | Out-Null
  Check "_worker.js node --check syntax" ($LASTEXITCODE -eq 0) "exit=$LASTEXITCODE"
} else {
  Write-Host "  SKIP node syntax check" -ForegroundColor DarkGray
}

$gitExe = if (Get-Command git -ErrorAction SilentlyContinue) { (Get-Command git).Source } else { 'C:\Program Files\Git\cmd\git.exe' }
if ((Test-Path (Join-Path $Root '.git')) -and (Test-Path $gitExe)) {
  & $gitExe -C $Root status --porcelain 2>$null | ForEach-Object {
    if ($_ -match 'deploy\.ps1|_worker\.js') {
      Write-Host "  WARN modified but not committed: $_" -ForegroundColor DarkYellow
    }
  }
}

$dt = (Get-Date) - $t0
if ($fail) {
  Write-Host "`n*** CHECK FAILED (${($dt.TotalMilliseconds)}ms) - abort deploy ***" -ForegroundColor Red
  exit 1
} else {
  Write-Host "`n*** ALL CHECKS PASSED (${($dt.TotalMilliseconds)}ms) ***" -ForegroundColor Green
  exit 0
}
