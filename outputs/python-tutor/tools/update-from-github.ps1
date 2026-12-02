# Brings a Git checkout of Python Desk up to date with GitHub before it starts.
# "Start Python Desk.cmd" runs this only when the app sits inside a Git checkout,
# so a copy extracted from the ZIP never reaches it.
#
# It never stands in the way of studying: when Git is missing, GitHub is
# unreachable, the checkout is on another branch, or local commits or edits would
# be overwritten, it says why and exits 0 so the launcher starts the copy already
# here. It only fast-forwards; it never resets, stashes, or discards anything.
$ErrorActionPreference = 'Continue'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$env:GIT_TERMINAL_PROMPT = '0'

function Show-Lines($lines) {
    foreach ($line in $lines) { Write-Host ('  ' + $line) }
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host 'Git is not installed, so Python Desk starts without checking GitHub for updates.'
    exit 0
}

$branch = & git -C $root symbolic-ref --quiet --short HEAD 2>$null
if ($LASTEXITCODE -ne 0 -or -not $branch) {
    Write-Host 'This copy is not on a branch, so it starts as it is.'
    exit 0
}
if ($branch -ne 'main') {
    Write-Host "This copy is on branch $branch, so it starts as it is. Switch to main to get updates automatically."
    exit 0
}

$before = (& git -C $root rev-parse HEAD).Trim()
Write-Host 'Checking GitHub for Python Desk updates...'
$out = & git -C $root -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 fetch --quiet origin main 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host 'GitHub could not be reached, so this copy starts as it is.'
    Show-Lines $out
    exit 0
}

$out = & git -C $root merge --ff-only --quiet FETCH_HEAD 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host 'This copy has commits or edits that GitHub does not have, so it starts as it is without updating:'
    Show-Lines $out
    exit 0
}

$after = (& git -C $root rev-parse HEAD).Trim()
if ($after -eq $before) {
    Write-Host 'Already up to date with GitHub.'
} else {
    $count = (& git -C $root rev-list --count "$before..$after").Trim()
    Write-Host "Updated from GitHub: $count new commits."
}
exit 0
