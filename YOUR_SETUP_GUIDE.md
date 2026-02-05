# 🚀 Quick Setup Guide for Your Supabase Project

## ✅ Step 1: Get Your Anon Key

1. Open this URL in your browser:
   https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/settings/api

2. Find the section "Project API keys"

3. Copy the **anon** **public** key (the long one that starts with `eyJ...`)

## ✅ Step 2: Update .env.local

1. Open: `frontend\.env.local`

2. Replace `PASTE_YOUR_ANON_KEY_HERE` with your actual anon key

3. Save the file

## ✅ Step 3: Deploy Database Schema

Run this in your Supabase SQL Editor:
https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/editor/sql

Copy the entire contents of `DATABASE_SCHEMA.sql` and paste it into the SQL editor, then click Run.

## ✅ Step 4: Deploy Edge Functions

Open PowerShell and run:

```powershell
# Link to your project
supabase link --project-ref wafnwykwwkijiokuuebx

# Deploy Price Ninja Agent
supabase functions deploy price_ninja_agent --project-ref wafnwykwwkijiokuuebx

# Deploy Client Recovery Agent
supabase functions deploy client_recovery_agent --project-ref wafnwykwwkijiokuuebx
```

## ✅ Step 5: Install & Start Frontend

```powershell
cd frontend
npm install
npm start
```

The app should open at http://localhost:3000

## ✅ Step 6: Login & Test

Login with:
- Email: admin@tutech.tn
- Password: admin123

Then go to Admin Dashboard and click "Run Agent" to test!

---

## 🔑 Your Credentials Summary

**Supabase URL:** https://wafnwykwwkijiokuuebx.supabase.co
**Project Ref:** wafnwykwwkijiokuuebx
**Database Password:** 3XHKkk5nA56TO5pW
**Anon Key:** (Get from dashboard - see Step 1 above)

---

## 📞 Need Help?

If you get stuck, check:
- SETUP.md (detailed instructions)
- SUPABASE_SETUP.md (Supabase-specific help)

Good luck! 🚀
