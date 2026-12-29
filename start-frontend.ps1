$ErrorActionPreference = "Stop"
$ProjectRoot = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "bhumigrid-frontend"

if (-not (Test-Path (Join-Path $ProjectRoot "package.json"))) {
    throw "Frontend project not found at '$ProjectRoot'."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "npm was not found. Install Node.js 18 or newer and reopen PowerShell."
}

Set-Location $ProjectRoot
if (-not (Test-Path (Join-Path $ProjectRoot "node_modules"))) {
    npm ci
    if ($LASTEXITCODE -ne 0) {
        throw "npm ci failed with exit code $LASTEXITCODE."
    }
}

npm run dev -- --host 127.0.0.1
exit $LASTEXITCODE
