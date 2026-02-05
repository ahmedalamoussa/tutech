# TUTECH - E-Commerce AI Agents Demo

A realistic e-commerce platform featuring two AI agents that demonstrate automated monitoring and customer engagement.

## 🎯 Project Overview

**Market:** Tunisia  
**Currency:** Tunisian Dinar (DT / TND)  
**Tech Stack:** React, Supabase (PostgreSQL, Edge Functions), TypeScript

### Two AI Agents

#### 🥷 **Price Ninja Agent**
- **Goal:** Monitor competitor prices and alert admin
- **Trigger:** Manual (dashboard button) or scheduled
- **Logic:**
  - Scans all products in database
  - Finds similar items from competitors (mock data)
  - Compares prices
  - Alerts admin if competitor price is 15%+ lower
  - Logs all actions

#### 🔄 **Client Recovery Agent**
- **Goal:** Re-engage inactive customers
- **Inactive Definition:** No login/order for 30 days (configurable)
- **Logic:**
  - Identifies inactive users
  - Generates personalized friendly messages
  - Includes discount codes (10% off)
  - Sends emails
  - Logs all actions

---

## 📁 Project Structure

```
ecommerce-agents/
├── DATABASE_SCHEMA.sql              # PostgreSQL schema
├── backend/
│   ├── price_ninja_agent.ts         # Edge Function for Price Ninja
│   └── client_recovery_agent.ts     # Edge Function for Client Recovery
├── frontend/
│   ├── App.tsx                      # Main React app & routing
│   ├── App.css                      # Global styles
│   ├── pages/
│   │   ├── LoginPage.tsx            # User authentication
│   │   ├── SignupPage.tsx           # User registration
│   │   ├── ProductsPage.tsx         # Customer product listing
│   │   ├── AdminDashboard.tsx       # Admin dashboard with agent controls
│   │   └── AgentLogsPage.tsx        # View all agent activity logs
│   ├── components/                  # Reusable components (if needed)
│   ├── .env.local                   # Environment variables
│   └── package.json
└── docs/
    ├── SETUP.md                     # Setup instructions
    ├── API.md                       # API documentation
    └── AGENTS.md                    # Agent logic explanation
```

---

## 🗄️ Database Schema

### Tables

1. **users** - User accounts with roles (admin/customer)
2. **products** - Clothing products with pricing in DT
3. **orders** - Customer purchases
4. **agent_logs** - All agent activities (for visibility)
5. **competitor_products** - Mock competitor data
6. **discount_codes** - Discount codes for recovery campaign
7. **agent_config** - Configurable agent parameters

[See DATABASE_SCHEMA.sql for full details]

---

## 🚀 Quick Start

### Prerequisites
- Supabase account
- Node.js 16+
- npm or yarn

### 1. Database Setup
```bash
# Create Supabase project at supabase.com
# Run SQL schema in Supabase SQL editor
psql -h [your-host] -U [user] -d [database] -f DATABASE_SCHEMA.sql
```

### 2. Backend Setup (Edge Functions)
```bash
# Install Supabase CLI
npm install -g supabase

# Link to Supabase project
supabase link --project-ref [project-ref]

# Deploy Edge Functions
supabase functions deploy price_ninja_agent
supabase functions deploy client_recovery_agent
```

### 3. Frontend Setup
```bash
cd frontend

# Create React app (if new)
npx create-react-app . --template typescript

# Install dependencies
npm install @supabase/supabase-js react-router-dom

# Create .env.local
cat > .env.local << EOF
REACT_APP_SUPABASE_URL=https://[your-project].supabase.co
REACT_APP_SUPABASE_ANON_KEY=[your-anon-key]
EOF

# Start development server
npm start
```

---

## 🔑 Environment Variables

### Frontend (.env.local)
```
REACT_APP_SUPABASE_URL=https://xxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJxxx...
```

### Backend (Supabase Secrets)
```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...
```

---

## 🤖 How Agents Work

### Price Ninja Agent

**Files:** `backend/price_ninja_agent.ts`

```
1. Fetch all products from DB
2. For each product:
   - Find competitors with similar items
   - Compare prices
   - Calculate % difference
3. If difference >= 15%:
   - Log alert
   - Send email to admin
4. Log run completion
```

**Example Alert:**
```
Product: Blue Denim Jeans
Our Price: 129.99 DT
Competitor (StyleWear): 109.99 DT
Difference: 15.4%
```

### Client Recovery Agent

**Files:** `backend/client_recovery_agent.ts`

```
1. Scan users table
2. Identify inactive users (30+ days)
3. For each inactive user:
   - Select random friendly message
   - Generate personalized message
   - Add discount code
   - Log message sent
4. Log scan completion
```

**Example Message:**
```
Hey Ahmed! Where have you been? We haven't seen you 
in 35 days! 😢

We just restocked some of your favorite categories, 
and we think you'll love what we've added.

Use code: COMEBACK10 for 10% OFF!
```

---

## 🎮 User Interface

### Customer View
- ✅ Product listing with filters
- ✅ Add to cart
- ✅ View profile

### Admin Dashboard
- 📊 Statistics (products, users, orders, revenue)
- 🤖 Agent Control Panel
  - Manual trigger for Price Ninja
  - Manual trigger for Client Recovery
- 📦 Product list overview
- 📋 Agent logs viewer

### Pages
- `/login` - User login
- `/signup` - New user signup
- `/products` - Product catalog
- `/admin/dashboard` - Admin panel
- `/admin/agents` - Agent activity logs

---

## 📧 Email Integration

Currently, email sending is **mocked** in the code. To enable real emails:

### Option 1: Supabase Email
```typescript
// Uncomment in agents
await supabase.functions.invoke('send-email', {
  body: {
    to: adminEmail,
    subject: '...',
    html: emailBody
  }
});
```

### Option 2: SendGrid Integration
```typescript
const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({...})
});
```

### Option 3: Brevo (Sendinblue)
```typescript
const response = await fetch('https://api.brevo.com/v3/smtp/email', {
  method: 'POST',
  headers: {
    'api-key': Deno.env.get('BREVO_API_KEY'),
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({...})
});
```

---

## 🔐 Security Considerations

✅ **Implemented:**
- Supabase Auth for user management
- Row-level security (RLS) ready on critical tables
- Service role key isolated to Edge Functions
- Input validation on forms

⚠️ **For Production:**
- Enable RLS policies on `users`, `orders`, `agent_logs` tables
- Implement rate limiting on API endpoints
- Add API key authentication for agent triggers
- Use environment secrets for email service
- Implement CSRF protection
- Add audit logging for admin actions

---

## 🧪 Testing the Agents

### Manual Test: Price Ninja
1. Go to Admin Dashboard
2. Click "Run Agent" for Price Ninja
3. Check Agent Logs page for alerts
4. Monitor `agent_logs` table in Supabase

### Manual Test: Client Recovery
1. Go to Admin Dashboard
2. Click "Run Agent" for Client Recovery
3. Check Agent Logs page for messages sent
4. Query inactive users: `SELECT * FROM users WHERE last_login < NOW() - INTERVAL '30 days'`

### Scheduled Runs (Production)
```bash
# Use cron-job.org or similar service
# POST to Supabase Edge Function endpoint daily
curl -X POST https://xxx.supabase.co/functions/v1/price_ninja_agent \
  -H "Authorization: Bearer $ANON_KEY"
```

---

## 📊 Database Queries

### Find Inactive Users
```sql
SELECT * FROM users 
WHERE last_login < NOW() - INTERVAL '30 days' 
AND role = 'customer';
```

### Get Price Alerts
```sql
SELECT * FROM agent_logs 
WHERE agent_name = 'price_ninja' 
AND action_type = 'email_sent' 
ORDER BY created_at DESC;
```

### Revenue by Category
```sql
SELECT p.category, SUM(o.total_price) as revenue 
FROM orders o 
JOIN products p ON o.product_id = p.id 
GROUP BY p.category 
ORDER BY revenue DESC;
```

---

## 🎨 Customization

### Add More Products
```typescript
// In AdminDashboard or create a ProductForm component
const { data, error } = await supabase
  .from('products')
  .insert({
    name: 'New Product',
    category: 't-shirt',
    price: 49.99,
    description: '...',
  });
```

### Adjust Price Threshold
```sql
-- Update config
UPDATE agent_config 
SET config_value = '20' 
WHERE agent_name = 'price_ninja' 
AND config_key = 'price_difference_threshold';
```

### Modify Inactivity Days
```sql
UPDATE agent_config 
SET config_value = '14' 
WHERE agent_name = 'client_recovery' 
AND config_key = 'inactivity_days';
```

---

## 🐛 Troubleshooting

### Agents not triggering
- Check Supabase Edge Functions logs
- Verify environment variables
- Ensure database tables exist

### No emails sent
- Verify email service configuration
- Check agent logs for errors
- Test email provider credentials

### Auth issues
- Clear browser cache/cookies
- Check Supabase Auth configuration
- Verify email in `users` table matches auth

---

## 📝 Demo Credentials

```
Admin:
Email: admin@tutech.tn
Password: admin123

Customer:
Email: customer1@example.com
Password: customer123
```

---

## 🚀 Deployment

### Vercel (Frontend)
```bash
npm run build
# Push to GitHub
# Connect to Vercel
```

### Supabase (Backend & Database)
- All infrastructure already hosted
- Edge Functions auto-deployed
- Database managed by Supabase

---

## 📚 Next Steps

1. ✅ Set up Supabase project
2. ✅ Run DATABASE_SCHEMA.sql
3. ✅ Deploy Edge Functions
4. ✅ Configure environment variables
5. ✅ Run React frontend
6. ✅ Test agents manually
7. ✅ Set up scheduled jobs
8. ✅ Integrate real email service
9. ✅ Deploy to production

---

## 🤝 Contributing

This is a demo project for AI agent showcase. Feel free to extend with:
- More agents (inventory, recommendations, etc.)
- Real payment integration
- Enhanced analytics
- Mobile app version

---

## 📄 License

MIT - Feel free to use for demos and learning

---

**Built for TUTECH AI Agents Showcase 🚀**
