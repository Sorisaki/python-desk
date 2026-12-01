# Fetch a selected subset of a GitHub repository at a pinned commit.
#
# Deterministic by design: resolves the ref to a commit SHA, downloads the
# archive for that SHA, copies only the requested paths, and records the
# provenance beside the files. Never runs, builds, or installs the content.
#
# Usage (from the builder root):
#   powershell -File library/tools/fetch-repo.ps1 -Repo AllenDowney/ThinkPython `
#     -Ref v3 -Include chapters,README.md -OutDir library/sources/think-python-3e
param(
  [Parameter(Mandatory = $true)][string]$Repo,
  [string]$Ref = 'HEAD',
  [string[]]$Include,
  [Parameter(Mandatory = $true)][string]$OutDir,
  [string]$Commit,
  [switch]$All
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

# Resolve the ref with git rather than the GitHub API. The API allows only 60
# unauthenticated requests an hour, which is easy to exhaust during a library
# pass; ls-remote has no such limit and returns the same immutable SHA.
if ($Commit) {
  $sha = $Commit
} else {
  $url = "https://github.com/$Repo.git"
  $lines = @(& git ls-remote $url $Ref 2>$null)
  if (-not $lines) { $lines = @(& git ls-remote $url "refs/heads/$Ref" "refs/tags/$Ref" 2>$null) }
  if (-not $lines) { throw "cannot resolve $Repo@$Ref" }
  $peeled = $lines | Where-Object { $_ -match '\^\{\}$' } | Select-Object -First 1
  $chosen = if ($peeled) { $peeled } else { $lines | Select-Object -First 1 }
  $sha = ($chosen -split "`t")[0]
}
$archive = Join-Path $env:TEMP ("lib-" + ($Repo -replace '/', '-') + "-$sha.tar.gz")
Invoke-WebRequest -Uri "https://codeload.github.com/$Repo/tar.gz/$sha" -OutFile $archive -UseBasicParsing

# Keep the staging root short: a deep temporary prefix plus a long repository
# path can exceed the Windows path limit during extraction.
$stage = Join-Path $env:TEMP ("lr-" + $sha.Substring(0, 8))
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null
& tar.exe -xzf $archive -C $stage
$root = Get-ChildItem $stage -Directory | Select-Object -First 1

New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
if (-not $All -and -not $Include) { throw 'pass -Include or -All' }
if ($All) {
  Get-ChildItem $root.FullName -Force | ForEach-Object {
    Copy-Item $_.FullName (Join-Path $OutDir $_.Name) -Recurse -Force
  }
} else {
  foreach ($item in $Include) {
    $from = Join-Path $root.FullName $item
    if (-not (Test-Path $from)) { Write-Error "missing path in $Repo@$sha : $item"; continue }
    $to = Join-Path $OutDir $item
    $parent = Split-Path $to -Parent
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
    Copy-Item $from $to -Recurse -Force
  }
}

$stamp = Get-Date -Format 'yyyy-MM-dd'
$lines = @(
  "repository: https://github.com/$Repo",
  "commit: $sha",
  "ref: $Ref",
  "archive: https://codeload.github.com/$Repo/tar.gz/$sha",
  "acquired: $stamp",
  "included: $(if ($All) { 'all tracked files' } else { $Include -join ', ' })",
  "note: $(if ($All) { 'whole repository at the recorded commit; no history or Git metadata' } else { 'selected paths only; no dependency tree, history, or build output' }); Git symbolic links are not recreated on Windows, so a few convenience links may be absent"
)
Set-Content -Path (Join-Path $OutDir 'PROVENANCE.txt') -Value $lines -Encoding utf8

Remove-Item $stage -Recurse -Force
Remove-Item $archive -Force
Write-Output "$Repo@$sha -> $OutDir"
