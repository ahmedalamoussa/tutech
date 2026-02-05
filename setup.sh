#!/bin/bash
# ============================================================================
# TUTECH E-Commerce - Quick Start Script
# This automates the setup process (for Linux/Mac)
# For Windows, follow SETUP.md manually or use WSL
# ============================================================================

set -e  # Exit on error

echo "🚀 TUTECH E-Commerce AI Agents Setup"
echo "======================================"
echo ""

# Step 1: Check prerequisites
echo "📋 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not installed. Install from https://nodejs.org"
    exit 1
fi
echo "✅ Node.js found: $(node --version)"

if ! command -v npm &> /dev/null; then
    echo "❌ npm not installed"
    exit 1
fi
echo "✅ npm found: $(npm --version)"

# Step 2: Setup frontend
echo ""
echo "📦 Setting up frontend..."
cd frontend

# Install dependencies
echo "Installing dependencies..."
npm install --legacy-peer-deps

# Create .env.local
if [ ! -f .env.local ]; then
    echo ""
    echo "🔑 Please enter your Supabase credentials:"
    read -p "SUPABASE_URL (https://xxx.supabase.co): " SUPABASE_URL
    read -p "SUPABASE_ANON_KEY: " SUPABASE_ANON_KEY
    
    cat > .env.local << EOF
REACT_APP_SUPABASE_URL=$SUPABASE_URL
REACT_APP_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY
EOF
    
    echo "✅ Created .env.local"
else
    echo "✅ .env.local already exists"
fi

cd ..

# Step 3: Information
echo ""
echo "✅ Setup complete!"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "📚 NEXT STEPS:"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "1️⃣  Create Supabase Project:"
echo "   Go to supabase.com → Create new project"
echo ""
echo "2️⃣  Deploy Database Schema:"
echo "   Open Supabase → SQL Editor"
echo "   Copy & paste contents of DATABASE_SCHEMA.sql"
echo "   Click Run"
echo ""
echo "3️⃣  Deploy Edge Functions:"
echo "   supabase link --project-ref [your-project-ref]"
echo "   supabase functions deploy price_ninja_agent"
echo "   supabase functions deploy client_recovery_agent"
echo ""
echo "4️⃣  Start Frontend:"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "5️⃣  Open App:"
echo "   http://localhost:3000"
echo ""
echo "6️⃣  Login with:"
echo "   Email: admin@tutech.tn"
echo "   Password: admin123"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "📖 For detailed instructions: See SETUP.md"
echo "═══════════════════════════════════════════════════════════"
