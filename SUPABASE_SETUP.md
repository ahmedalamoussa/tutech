// ============================================================================
// SUPABASE CONFIG - How to set up and deploy
// ============================================================================

# Step 1: Create Supabase Project
Go to supabase.com → New Project
- Name: tutech-ecommerce
- Password: (save securely)
- Region: Choose your region
- Wait 2 minutes for initialization

# Step 2: Get Your API Credentials
Dashboard → Settings → API

Copy these three values:
1. Project URL
   - Looks like: https://abc123def.supabase.co
   - Use for: REACT_APP_SUPABASE_URL

2. Anon/Public Key
   - Looks like: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   - Use for: REACT_APP_SUPABASE_ANON_KEY (safe for frontend)

3. Service Role Secret
   - Looks like: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   - Use for: Edge Functions only (KEEP PRIVATE)
   - Use for: Backend API calls

# Step 3: Create Database Tables
SQL Editor → New Query
Paste entire DATABASE_SCHEMA.sql
Click Run
Wait for success

# Step 4: Verify Tables
Run this query:
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

You should see:
- users
- products
- orders
- agent_logs
- competitor_products
- discount_codes
- agent_config

# Step 5: Deploy Edge Functions
Terminal:
```
supabase link --project-ref [project-ref-from-url]
supabase functions deploy price_ninja_agent
supabase functions deploy client_recovery_agent
```

Get project ref from URL: https://[PROJECT-REF].supabase.co

# Step 6: Configure Frontend
frontend/.env.local
REACT_APP_SUPABASE_URL=https://[your-project].supabase.co
REACT_APP_SUPABASE_ANON_KEY=[your-anon-key]

# Step 7: Run Frontend
```
cd frontend
npm install
npm start
```

Opens on http://localhost:3000

# ============================================================================
# IMPORTANT SECURITY NOTES
# ============================================================================

❌ NEVER share your Service Role Key publicly
❌ NEVER commit .env.local to git
❌ NEVER hardcode credentials in code
✅ Use environment variables for all secrets
✅ Anon key is safe to expose (it's public anyway)
✅ Enable Row Level Security (RLS) in production

# ============================================================================
# Testing
# ============================================================================

1. Go to http://localhost:3000/signup
2. Create account
3. Check Supabase Dashboard → Authentication → Users
4. Login with created account
5. Should see products page
6. Make yourself admin (SQL):
   UPDATE users SET role = 'admin' WHERE email = 'your-email';
7. Login again - should see admin dashboard
8. Try running agents

# ============================================================================
# Troubleshooting
# ============================================================================

Can't connect to Supabase?
→ Check URL is correct in .env.local
→ Check anon key is valid
→ Restart React dev server

Auth not working?
→ Verify user exists: SELECT * FROM users;
→ Check Supabase Email configuration
→ Verify user role: SELECT * FROM users WHERE role = 'admin';

Agents not running?
→ Check functions deployed: supabase functions list
→ Check logs: supabase functions logs price_ninja_agent
→ Verify database tables exist

Products not showing?
→ SELECT * FROM products; (in Supabase SQL Editor)
→ Check browser console for errors
→ Verify Supabase URL in .env.local

# ============================================================================
# Edge Functions - How They Work
# ============================================================================

HTTP Endpoint:
POST https://[project-ref].supabase.co/functions/v1/price_ninja_agent

With Auth Header:
Authorization: Bearer [ANON_KEY]

Response:
{
  "success": true,
  "alerts_count": 3,
  "alerts": [...]
}

# ============================================================================
# Email Integration (Optional)
# ============================================================================

Currently emails are MOCKED. To enable real emails:

Option 1: SendGrid
1. Sign up at sendgrid.com
2. Get API key
3. Add secret: supabase secrets set SENDGRID_API_KEY "key"
4. Uncomment SendGrid code in agents

Option 2: Brevo
1. Sign up at brevo.com
2. Get API key
3. Add secret: supabase secrets set BREVO_API_KEY "key"
4. Uncomment Brevo code in agents

Option 3: Resend
1. Sign up at resend.com (easiest for Deno/Supabase)
2. Get API key
3. Add secret: supabase secrets set RESEND_API_KEY "key"

# ============================================================================
# Scheduling Agents (Optional)
# ============================================================================

Run agents automatically with GitHub Actions:

1. Create .github/workflows/agents.yml in your repo

2. Add this content:
```yaml
name: Run AI Agents

on:
  schedule:
    - cron: '0 9 * * *'  # Every day at 9 AM UTC

jobs:
  price-ninja:
    runs-on: ubuntu-latest
    steps:
      - name: Run Price Ninja
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/price_ninja_agent \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_KEY }}"

  client-recovery:
    runs-on: ubuntu-latest
    steps:
      - name: Run Client Recovery
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/client_recovery_agent \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_KEY }}"
```

3. Add secrets to GitHub:
   - SUPABASE_URL
   - SUPABASE_KEY (anon key)

# ============================================================================
# Next: Read SETUP.md for complete step-by-step guide
# ============================================================================
