# TUTECH E-Commerce - Agent Showcase

## 📁 Project Files

This project demonstrates two AI agents in a realistic e-commerce environment.

### Directory Structure

```
ecommerce-agents/
├── DATABASE_SCHEMA.sql           ← PostgreSQL schema (run in Supabase)
├── README.md                      ← Main documentation
├── SETUP.md                       ← Step-by-step setup guide
├── AGENTS.md                      ← Agent architecture & logic
│
├── backend/
│   ├── price_ninja_agent.ts       ← Edge Function for price monitoring
│   └── client_recovery_agent.ts   ← Edge Function for user re-engagement
│
└── frontend/
    ├── App.tsx                    ← Main React app & routing
    ├── App.css                    ← Global styles
    ├── package.json               ← Frontend dependencies
    ├── tsconfig.json              ← TypeScript config
    ├── .env.local                 ← Environment variables
    │
    └── pages/
        ├── LoginPage.tsx          ← User authentication
        ├── SignupPage.tsx         ← User registration
        ├── ProductsPage.tsx       ← Customer product listing
        ├── AdminDashboard.tsx     ← Admin dashboard with agent controls
        └── AgentLogsPage.tsx      ← View agent activity logs
```

## 🚀 Quick Start

1. **Setup Database**
   ```bash
   # Copy DATABASE_SCHEMA.sql contents into Supabase SQL Editor
   # Run all SQL commands
   ```

2. **Deploy Edge Functions**
   ```bash
   supabase link --project-ref [your-project]
   supabase functions deploy price_ninja_agent
   supabase functions deploy client_recovery_agent
   ```

3. **Configure Frontend**
   ```bash
   cd frontend
   npm install
   # Create .env.local with your Supabase credentials
   npm start
   ```

See [SETUP.md](SETUP.md) for detailed instructions.

## 🤖 Agents Overview

### 🥷 Price Ninja Agent
- Monitors competitor prices
- Alerts admin when prices are 15%+ lower
- Runs on-demand or scheduled
- Logs all alerts for analysis

### 🔄 Client Recovery Agent
- Finds inactive users (30+ days)
- Sends personalized re-engagement emails
- Includes 10% discount codes
- Tracks all messages sent

## 📊 Key Features

✅ User authentication (signup/login)  
✅ Product catalog with filtering  
✅ Admin dashboard with statistics  
✅ Manual agent triggers  
✅ Comprehensive agent logging  
✅ Responsive UI design  
✅ Real-time database updates  

## 🔑 Demo Credentials

```
Admin:
Email: admin@tutech.tn
Password: admin123

Customer:
Email: customer1@example.com
Password: customer123
```

## 📚 Documentation

- [README.md](README.md) - Full documentation & overview
- [SETUP.md](SETUP.md) - Step-by-step setup instructions
- [AGENTS.md](AGENTS.md) - Deep dive into agent logic

## 🎨 Tech Stack

- **Frontend:** React + TypeScript
- **Backend:** Supabase Edge Functions
- **Database:** PostgreSQL (via Supabase)
- **Auth:** Supabase Auth
- **Styling:** CSS Grid & Flexbox

## 🚀 Deployment

- **Frontend:** Deploy to Vercel, Netlify, or GitHub Pages
- **Backend:** Already hosted on Supabase
- **Database:** Managed by Supabase

## 📧 Email Integration

Agents currently mock email sending. To enable real emails:

1. Sign up for SendGrid or Brevo
2. Add API key to Supabase secrets
3. Uncomment email sending code in agents

## 🐛 Troubleshooting

**Can't login?**
- Verify email in Supabase users table
- Check Supabase Auth configuration

**Agents not running?**
- Check Edge Function logs: `supabase functions logs [name]`
- Verify database tables exist

**Products not showing?**
- Run: `SELECT * FROM products;` in Supabase SQL Editor
- Check browser console for errors

## 🤝 Support

- Supabase Docs: https://supabase.com/docs
- React Docs: https://react.dev
- TypeScript: https://www.typescriptlang.org/docs

---

**Built for demonstrating AI agents in realistic scenarios 🚀**
