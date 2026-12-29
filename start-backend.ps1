$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$Python = Join-Path $ProjectRoot "venv\Scripts\python.exe"

if (-not (Test-Path $Python)) {
    throw "Python virtual environment not found at '$Python'. Run: python -m venv venv; .\venv\Scripts\python.exe -m pip install -r requirements.txt"
}

Set-Location $ProjectRoot
& $Python -m uvicorn main:app --host 127.0.0.1 --port 8002
exit $LASTEXITCODE
