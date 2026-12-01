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
  [Parameter(Mandatory = $true)][string[]]$Include,
  [Parameter(Mandatory = $true)][string]$OutDir
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$commit = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/commits/$Ref" -Headers @{ 'User-Agent' = 'python-desk-library' }
$sha = $commit.sha
$archive = Join-Path $env:TEMP ("lib-" + ($Repo -replace '/', '-') + "-$sha.tar.gz")
Invoke-WebRequest -Uri "https://codeload.github.com/$Repo/tar.gz/$sha" -OutFile $archive -UseBasicParsing

$stage = Join-Path $env:TEMP ("lib-" + ($Repo -replace '/', '-') + "-$sha")
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null
& tar.exe -xzf $archive -C $stage
$root = Get-ChildItem $stage -Directory | Select-Object -First 1

New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
foreach ($item in $Include) {
  $from = Join-Path $root.FullName $item
  if (-not (Test-Path $from)) { Write-Error "missing path in $Repo@$sha : $item"; continue }
  $to = Join-Path $OutDir $item
  $parent = Split-Path $to -Parent
  New-Item -ItemType Directory -Path $parent -Force | Out-Null
  Copy-Item $from $to -Recurse -Force
}

$stamp = Get-Date -Format 'yyyy-MM-dd'
$lines = @(
  "repository: https://github.com/$Repo",
  "commit: $sha",
  "ref: $Ref",
  "archive: https://codeload.github.com/$Repo/tar.gz/$sha",
  "acquired: $stamp",
  "included: $($Include -join ', ')",
  "note: selected paths only; no dependency tree, history, or build output"
)
Set-Content -Path (Join-Path $OutDir 'PROVENANCE.txt') -Value $lines -Encoding utf8

Remove-Item $stage -Recurse -Force
Remove-Item $archive -Force
Write-Output "$Repo@$sha -> $OutDir"
