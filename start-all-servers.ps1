# start-all-servers.ps1
# CareLoop - Start All Servers Script
# This script starts Python Diet API, Node.js Backend, and React Frontend

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🚀 CARELOOP APPLICATION STARTUP" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

# Get the script directory
$ROOT_DIR = $PSScriptRoot

Write-Host "📂 Project Root: $ROOT_DIR`n" -ForegroundColor Yellow

# Check if Python is installed
Write-Host "🔍 Checking Python installation..." -ForegroundColor Cyan
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found! Please install Python 3.8+" -ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
Write-Host "🔍 Checking Node.js installation..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js 16+" -ForegroundColor Red
    exit 1
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🚀 STARTING SERVERS" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

# Start Python Diet Predictor API
Write-Host "1️⃣  Starting Diet Predictor API (Port 8485)..." -ForegroundColor Yellow
$pythonArgs = "-NoExit", "-Command", "cd '$ROOT_DIR'; Write-Host '🥗 DIET PREDICTOR API' -ForegroundColor Green; python diet_predictor_api.py"
Start-Process powershell -ArgumentList $pythonArgs
Write-Host "   ✅ Python API started in new window" -ForegroundColor Green
Start-Sleep -Seconds 3

# Start Node.js Backend
Write-Host "`n2️⃣  Starting Node.js Backend (Port 8001)..." -ForegroundColor Yellow
$backendPath = Join-Path $ROOT_DIR "careloop-backend"
$nodeArgs = "-NoExit", "-Command", "cd '$backendPath'; Write-Host '💊 CARELOOP BACKEND' -ForegroundColor Green; node server.js"
Start-Process powershell -ArgumentList $nodeArgs
Write-Host "   ✅ Node.js Backend started in new window" -ForegroundColor Green
Start-Sleep -Seconds 2

# Start React Frontend
Write-Host "`n3️⃣  Starting React Frontend (Port 5174)..." -ForegroundColor Yellow
$frontendPath = Join-Path $ROOT_DIR "MEDTECH\healthcare-frontend"
Write-Host "   Opening React dev server in new window..." -ForegroundColor Cyan
$reactArgs = "-NoExit", "-Command", "cd '$frontendPath'; Write-Host '⚛️  REACT FRONTEND' -ForegroundColor Green; npm run dev"
Start-Process powershell -ArgumentList $reactArgs
Write-Host "   ✅ React Frontend started in new window" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✅ ALL SERVERS STARTED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📋 Server Status:" -ForegroundColor Yellow
Write-Host "   🥗 Diet Predictor API: http://127.0.0.1:8485" -ForegroundColor White
Write-Host "   💊 Node.js Backend:    http://localhost:8001" -ForegroundColor White
Write-Host "   ⚛️  React Frontend:     http://localhost:5174" -ForegroundColor White

Write-Host "`n📚 Quick Links:" -ForegroundColor Yellow
Write-Host "   📖 API Docs (Swagger): http://127.0.0.1:8485/apidocs" -ForegroundColor Cyan
Write-Host "   🏥 Frontend App:       http://localhost:5174" -ForegroundColor Cyan
Write-Host "   🔍 Backend Health:     http://localhost:8001/health" -ForegroundColor Cyan

Write-Host "`n💡 Tips:" -ForegroundColor Yellow
Write-Host "   • Check each terminal window for startup logs" -ForegroundColor Gray
Write-Host "   • All servers run in separate PowerShell windows" -ForegroundColor Gray
Write-Host "   • Close windows to stop individual servers" -ForegroundColor Gray
Write-Host "   • Press Ctrl+C in each window to stop servers" -ForegroundColor Gray

Write-Host "`n🎉 CareLoop is ready! Open http://localhost:5174 in your browser`n" -ForegroundColor Green

# Wait for user input before closing
Write-Host "Press any key to exit this startup script..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
