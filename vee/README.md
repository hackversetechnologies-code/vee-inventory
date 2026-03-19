# VEE — Smart Inventory & Business Management Platform

A production-ready, fully modular inventory management system built with React, Supabase, and Gemini AI. Customizable for any business type.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| State | Zustand (with persistence) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Charts | Recharts |
| AI | Google Gemini 1.5 Flash (free) |
| Icons | Lucide React |
| PWA | vite-plugin-pwa |
| Styling | CSS Variables (no Tailwind needed) |

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo>
cd vee-inventory
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

VITE_GEMINI_API_KEY=your-gemini-key  # free at aistudio.google.com
```

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Paste and run the contents of `supabase-schema.sql`
4. Copy your `Project URL` and `anon key` into `.env`

### 4. Run locally

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

---

## Project Structure

```
vee/
├── src/
│   ├── components/
│   │   ├── ui/          # Reusable UI: Button, Input, Card, Badge, Modal, Table...
│   │   └── layout/      # Sidebar, Topbar, AppLayout
│   ├── pages/
│   │   ├── auth/        # Login, Register
│   │   ├── onboarding/  # 4-step setup wizard
│   │   ├── dashboard/   # Main dashboard with charts
│   │   ├── inventory/   # Full CRUD inventory
│   │   └── all-pages    # Transactions, Suppliers, Analytics, Alerts, AI, Settings
│   ├── lib/
│   │   ├── supabase.js  # Supabase client + all DB helpers
│   │   └── ai.js        # Gemini AI integration + fallback
│   ├── store/
│   │   └── index.js     # Zustand global store + demo data
│   └── styles/
│       └── globals.css  # CSS variable design system
├── supabase-schema.sql  # Full database schema with RLS
├── .env.example
└── vite.config.js       # PWA config
```

---

## Features

### Core
- **Multi-tenant** — Each business has isolated data (Supabase RLS)
- **Onboarding wizard** — Business customization on first login
- **Dark / Light mode** — Persisted per user
- **PWA ready** — Installable on mobile and desktop
- **Fully responsive** — Mobile, tablet, desktop

### Inventory
- Add, edit, delete products with full details
- Real-time stock level tracking with progress bars
- Table and grid view modes
- Low stock / out of stock alerts with reorder
- Stock movement audit trail (via Supabase triggers)

### Business Intelligence
- Revenue trend charts (monthly)
- Category breakdown
- Profit margin analysis
- Order trend lines

### AI (Gemini)
- Natural language inventory queries
- Stock health analysis
- Demand forecasting recommendations
- Profit optimization suggestions
- Works offline with smart fallbacks

---

## Customization for Any Business

During onboarding, admins choose:
- Business type (retail, pharmacy, warehouse, restaurant, etc.)
- Currency (USD, EUR, GBP, NGN, GHS, KES, ZAR, INR)
- Active modules
- Dashboard widgets

The design system uses CSS variables — change `--blue` in `globals.css` to your brand color and the entire app updates.

---

## Demo Mode

VEE works **without Supabase** for evaluation:
- Login with any email + password (6+ chars)
- Full demo data loaded automatically
- All features work with local state

---

## Deployment

**Vercel (recommended):**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm run build
# drag dist/ to netlify.com
```

Add your environment variables in the deployment platform dashboard.

---

## License

MIT — free to use and customize for any business.
