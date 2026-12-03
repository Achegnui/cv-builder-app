# prompt.ps1: git helper so Copilot does not have to run git commands.
# Usage:
#   .\prompt.ps1 start 11b greeting
#   (run the Copilot prompt, test it)
#   .\prompt.ps1 ship 11b greeting "Greeting and clickable issues"
param(
  [Parameter(Mandatory)][ValidateSet("start","ship")][string]$Action,
  [Parameter(Mandatory)][string]$Id,
  [Parameter(Mandatory)][string]$Name,
  [string]$Message = ""
)
$ErrorActionPreference = "Stop"
function G { git @args; if ($LASTEXITCODE -ne 0) { throw "git $args failed" } }
$branch = "feature/prompt-$Id-$Name"
$tag = "prompt-$Id-$Name"

if ($Action -eq "start") {
  if (git status --porcelain) { throw "You have uncommitted changes. Commit or stash them first." }
  G switch main
  G pull origin main
  G switch -c $branch
  Write-Host "Ready on $branch" -ForegroundColor Green
  return
}

if ((git branch --show-current) -ne $branch) { throw "You are not on $branch." }
Write-Host "Type-check..." -ForegroundColor Cyan
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw "Type-check failed. Fix the errors, then run ship again." }
G add -A
$bad = git diff --cached --name-only | Select-String -Pattern '\.env|\.lnk$|\.tsupgrader|node_modules'
if ($bad) { G reset; throw "Unwanted files were staged: $bad. Add them to .gitignore and retry." }
if (-not (git diff --cached --name-only)) { throw "Nothing to commit." }
G commit -m "Prompt ${Id}: $Message"
if (git tag -l $tag) { $tag = "$tag-v2" }
G tag -a $tag -m "Prompt $Id done: $Message"
G push -u origin HEAD
G push origin $tag
G switch main
G pull origin main
git merge --no-ff $branch -m "Merge prompt ${Id}: $Name"
if ($LASTEXITCODE -ne 0) { git merge --abort; throw "Merge conflict. Merge aborted. Send me the message." }
G push origin main
git log --oneline -3
Write-Host "Shipped $tag and merged into main." -ForegroundColor Green
