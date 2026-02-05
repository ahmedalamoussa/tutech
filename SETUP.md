# Setup Instructions

Complete guide to get the TUTECH E-Commerce app running with AI agents.

## Prerequisites
- ✅ Supabase account (free tier OK)
- ✅ Node.js 16+ installed
- ✅ npm or yarn
- ✅ Git (optional)

---

## Step 1: Supabase Project Setup

### 1.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Create new project:
   - **Name:** tutech-ecommerce
   - **Password:** (save securely)
   - **Region:** Choose closest to your location
4. Wait for project initialization (~2 min)

### 1.2 Get Your Credentials
1. Go to Settings → API
2. Copy:
   - **Project URL** → REACT_APP_SUPABASE_URL
   - **anon public key** → REACT_APP_SUPABASE_ANON_KEY
   - **service_role secret** → SUPABASE_SERVICE_ROLE_KEY (keep secure)

### 1.3 Create Database Schema
1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Copy entire contents of [DATABASE_SCHEMA.sql](DATABASE_SCHEMA.sql)
4. Paste into SQL editor
5. Click "Run"
6. Wait for completion (should see "Success" message)

**Verify tables were created:**
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

---

## Step 2: Deploy Edge Functions

### 2.1 Install Supabase CLI
```bash
# macOS/Linux
brew install supabase

# Windows (using npm)
npm install -g supabase
```

### 2.2 Initialize Functions Locally
```bash
cd backend

# Create functions directory
mkdir -p supabase/functions

# Copy our agents to correct location
cp price_ninja_agent.ts supabase/functions/price_ninja_agent/index.ts
cp client_recovery_agent.ts supabase/functions/client_recovery_agent/index.ts
```

### 2.3 Deploy to Supabase
```bash
# Link to your Supabase project
supabase link --project-ref [your-project-ref]

# Deploy functions
supabase functions deploy price_ninja_agent
supabase functions deploy client_recovery_agent

# Verify deployment
supabase functions list
```

### 2.4 Set Environment Secrets
```bash
# Set secrets for functions
supabase secrets set SUPABASE_URL="https://[project-ref].supabase.co"
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="[your-service-role-key]"
```

**Verify in Supabase Dashboard:**
- Go to Functions → Edge Functions
- Click on each function to see deployment status
- Should show "Deployed" in green

---

## Step 3: Frontend Setup

### 3.1 Create React App (if starting fresh)
```bash
cd frontend

# Option 1: Create new React app with TypeScript
npx create-react-app . --template typescript

# Option 2: Or use Vite (faster)
npm create vite@latest . -- --template react-ts
```

### 3.2 Install Dependencies
```bash
npm install @supabase/supabase-js @supabase/auth-helpers-react react-router-dom
```

### 3.3 Environment Configuration
```bash
# Create .env.local file in frontend directory
cat > .env.local << 'EOF'
REACT_APP_SUPABASE_URL=https://[your-project].supabase.co
REACT_APP_SUPABASE_ANON_KEY=[your-anon-key]
EOF
```

**Replace:**
- `[your-project]` → Your Supabase project name
- `[your-anon-key]` → Your anon public key

### 3.4 Copy App Files
```bash
# Copy TypeScript components
cp App.tsx src/
cp App.css src/
cp -r pages/* src/pages/

# Or if using new Vite project, adjust import paths
```

### 3.5 Run Frontend
```bash
npm start
# App should open at http://localhost:3000
```

---

## Step 4: Verify Everything Works

### 4.1 Test Database
```bash
# In Supabase SQL Editor, run:
SELECT COUNT(*) as product_count FROM products;
SELECT * FROM users LIMIT 5;
```

### 4.2 Test Authentication
1. Go to http://localhost:3000/signup
2. Create new account
3. Should see success message
4. Check Supabase → Authentication → Users

### 4.3 Test Products Page
1. Login with your account
2. Go to /products
3. Should see clothing products

### 4.4 Test Admin Dashboard
```bash
# In Supabase SQL Editor, update your user to admin:
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

1. Refresh page
2. Should see admin dashboard option
3. Check agent control panel

### 4.5 Test Price Ninja Agent
1. Go to Admin Dashboard
2. Click "Run Agent" for Price Ninja
3. Wait 2 seconds
4. Should see success message
5. Go to Agent Logs page
6. Should see new log entries

### 4.6 Test Client Recovery Agent
1. Same process as Price Ninja
2. Should show recovery message

---

## Step 5: Configure Email (Optional)

### Option A: SendGrid (Recommended)
1. Sign up at [sendgrid.com](https://sendgrid.com)
2. Get API key
3. Add to Supabase secrets:
   ```bash
   supabase secrets set SENDGRID_API_KEY="your-key"
   ```
4. Uncomment SendGrid code in agents

### Option B: Brevo (Sendinblue)
1. Sign up at [brevo.com](https://brevo.com)
2. Get API key
3. Add to Supabase secrets:
   ```bash
   supabase secrets set BREVO_API_KEY="your-key"
   ```

---

## Step 6: Scheduled Agent Runs (Optional)

To run agents automatically on a schedule:

### Option 1: GitHub Actions
```yaml
# .github/workflows/agents.yml
name: Run Agents Daily

on:
  schedule:
    - cron: '0 9 * * *'  # 9 AM UTC daily

jobs:
  run-agents:
    runs-on: ubuntu-latest
    steps:
      - name: Run Price Ninja
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/price_ninja_agent \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_KEY }}"
      
      - name: Run Client Recovery
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/client_recovery_agent \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_KEY }}"
```

### Option 2: External Cron Service
Use [cron-job.org](https://cron-job.org) or [easycron.com](https://easycron.com):
```
POST https://[your-project].supabase.co/functions/v1/price_ninja_agent
Headers: Authorization: Bearer [anon-key]
```

---

## Troubleshooting

### Issue: "Connection refused" when testing
**Solution:** Ensure your Supabase project is active and API URL is correct

### Issue: Functions return 404
**Solution:** 
```bash
supabase functions list
supabase functions deploy [function-name]
```

### Issue: Can't login
**Solution:** 
- Check email verification in Supabase → Authentication
- Verify user exists: `SELECT * FROM users WHERE email = 'your-email'`

### Issue: Products not showing
**Solution:**
- Verify products table has data: `SELECT * FROM products;`
- Check browser console for errors
- Verify Supabase credentials in .env.local

### Issue: Agents not running
**Solution:**
- Check Edge Function logs: `supabase functions logs [function-name]`
- Verify environment variables are set
- Test function directly in Supabase dashboard

---

## Production Deployment

### Frontend (Vercel)
```bash
npm run build
git push origin main  # Vercel auto-deploys from GitHub
```

### Backend (Supabase)
- Everything is already managed by Supabase
- Functions auto-scale
- Database backups automatic

### Custom Domain
1. Buy domain (GoDaddy, Namecheap, etc.)
2. In Vercel → Settings → Domains
3. Add your custom domain

---

## Next Steps

1. ✅ Customize products for your store
2. ✅ Add real email service
3. ✅ Set up scheduled agent runs
4. ✅ Configure payment processing (Stripe, PayPal)
5. ✅ Add more agents (inventory, recommendations)
6. ✅ Deploy to production domain

---

## Support

- **Supabase Docs:** https://supabase.com/docs
- **React Docs:** https://react.dev
- **TypeScript Docs:** https://www.typescriptlang.org/docs

---

**Ready to showcase AI agents! 🚀**
