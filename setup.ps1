# ============================================================================
# TUTECH E-Commerce - Quick Start Windows Script
# Run this in PowerShell as Administrator
# ============================================================================

Write-Host "🚀 TUTECH E-Commerce AI Agents Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check prerequisites
Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js not installed. Install from https://nodejs.org" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Node.js found: $(node --version)" -ForegroundColor Green

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm not installed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ npm found: $(npm --version)" -ForegroundColor Green

# Step 2: Setup frontend
Write-Host ""
Write-Host "📦 Setting up frontend..." -ForegroundColor Yellow
Set-Location frontend

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install --legacy-peer-deps

# Create .env.local
if (-not (Test-Path .env.local)) {
    Write-Host ""
    Write-Host "🔑 Please enter your Supabase credentials:" -ForegroundColor Yellow
    $SUPABASE_URL = Read-Host "SUPABASE_URL (https://xxx.supabase.co)"
    $SUPABASE_ANON_KEY = Read-Host "SUPABASE_ANON_KEY"
    
    $envContent = @"
REACT_APP_SUPABASE_URL=$SUPABASE_URL
REACT_APP_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY
"@
    
    $envContent | Out-File -FilePath .env.local -Encoding UTF8
    Write-Host "✅ Created .env.local" -ForegroundColor Green
} else {
    Write-Host "✅ .env.local already exists" -ForegroundColor Green
}

Set-Location ..

# Step 3: Information
Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📚 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣  Create Supabase Project:" -ForegroundColor White
Write-Host "   Go to supabase.com → Create new project" -ForegroundColor Gray
Write-Host ""
Write-Host "2️⃣  Deploy Database Schema:" -ForegroundColor White
Write-Host "   Open Supabase → SQL Editor" -ForegroundColor Gray
Write-Host "   Copy & paste contents of DATABASE_SCHEMA.sql" -ForegroundColor Gray
Write-Host "   Click Run" -ForegroundColor Gray
Write-Host ""
Write-Host "3️⃣  Deploy Edge Functions:" -ForegroundColor White
Write-Host "   supabase link --project-ref [your-project-ref]" -ForegroundColor Gray
Write-Host "   supabase functions deploy price_ninja_agent" -ForegroundColor Gray
Write-Host "   supabase functions deploy client_recovery_agent" -ForegroundColor Gray
Write-Host ""
Write-Host "4️⃣  Start Frontend:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "5️⃣  Open App:" -ForegroundColor White
Write-Host "   http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "6️⃣  Login with:" -ForegroundColor White
Write-Host "   Email: admin@tutech.tn" -ForegroundColor Gray
Write-Host "   Password: admin123" -ForegroundColor Gray
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📖 For detailed instructions: See SETUP.md" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
