# Checks tools/update-from-github.ps1 against throwaway Git repositories.
# Windows only (Windows PowerShell 5.1); CI runs it in the "Windows launcher" job.
# Run from the app folder: powershell -NoProfile -ExecutionPolicy Bypass -File tests/update-from-github.test.ps1
$ErrorActionPreference = 'Continue'
$script = (Resolve-Path (Join-Path $PSScriptRoot '..\tools\update-from-github.ps1')).Path
$work = Join-Path ([IO.Path]::GetTempPath()) ('pd-launcher-' + [guid]::NewGuid())
$failures = 0

function Git { & git.exe @args 2>&1 | Out-Null; if ($LASTEXITCODE -ne 0) { throw "git $args failed" } }
function Head($repo) { (& git.exe -C $repo rev-parse HEAD).Trim() }
function Commit($repo, $name) {
    Set-Content -Path (Join-Path $repo "$name.txt") -Value $name
    Git -C $repo add -A
    Git -C $repo -c user.name=test -c user.email=test@example.invalid commit -q -m $name
}
function Run-Update($repo) {
    $copy = Join-Path $repo 'outputs\python-tutor\tools\update-from-github.ps1'
    $output = & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $copy 2>&1 | Out-String
    return @{ Code = $LASTEXITCODE; Output = $output }
}
function Check($name, $condition, $detail) {
    if ($condition) { Write-Host "ok - $name" }
    else { Write-Host "not ok - $name`n$detail"; $script:failures++ }
}

try {
    New-Item -ItemType Directory -Path $work | Out-Null
    $origin = Join-Path $work 'origin.git'
    $seed = Join-Path $work 'seed'
    $clone = Join-Path $work 'clone'
    Git init -q --bare -b main $origin
    Git init -q -b main $seed
    New-Item -ItemType Directory -Path (Join-Path $seed 'outputs\python-tutor\tools') | Out-Null
    Copy-Item $script (Join-Path $seed 'outputs\python-tutor\tools\update-from-github.ps1')
    Commit $seed 'first'
    Git -C $seed remote add origin $origin
    Git -C $seed push -q origin main
    Git clone -q $origin $clone

    $run = Run-Update $clone
    Check 'an up-to-date copy stays put' ($run.Code -eq 0 -and $run.Output -match 'Already up to date') $run.Output

    Commit $seed 'second'
    Commit $seed 'third'
    Git -C $seed push -q origin main
    $run = Run-Update $clone
    Check 'a behind copy fast-forwards to GitHub' ($run.Code -eq 0 -and (Head $clone) -eq (Head $seed) -and $run.Output -match '2 new commits') $run.Output

    Commit $seed 'fourth'
    Git -C $seed push -q origin main
    Commit $clone 'local'
    $local = Head $clone
    $run = Run-Update $clone
    Check 'local commits are kept, not overwritten' ($run.Code -eq 0 -and (Head $clone) -eq $local -and $run.Output -match 'starts as it is') $run.Output
    Git -C $clone reset -q --hard origin/main~1

    Set-Content -Path (Join-Path $clone 'fourth.txt') -Value 'my edit'
    $run = Run-Update $clone
    Check 'an untracked file in the way is kept' ($run.Code -eq 0 -and (Get-Content (Join-Path $clone 'fourth.txt')) -eq 'my edit') $run.Output
    Remove-Item (Join-Path $clone 'fourth.txt')

    Git -C $clone switch -q -c experiment
    $before = Head $clone
    $run = Run-Update $clone
    Check 'another branch starts without updating' ($run.Code -eq 0 -and (Head $clone) -eq $before -and $run.Output -match 'branch experiment') $run.Output
    Git -C $clone switch -q main

    Git -C $clone remote set-url origin (Join-Path $work 'missing.git')
    $before = Head $clone
    $run = Run-Update $clone
    Check 'an unreachable GitHub still lets the copy start' ($run.Code -eq 0 -and (Head $clone) -eq $before -and $run.Output -match 'could not be reached') $run.Output
} finally {
    Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}
if ($failures) { Write-Host "$failures launcher check(s) failed"; exit 1 }
Write-Host 'Launcher update checks passed.'
