# Quantzz Cafe & Roastery — Koregaon Park, Pune

A full-stack specialty Indian cafe web platform + Admin Operations KDS built with **Next.js 15**, **Tailwind CSS v4**, **Anime.js v4**, **Framer Motion**, **OGL / WebGL** (React Bits), and **Zod**-validated Route Handler APIs.

## Features
- **Interactive Latte Art Fluid Game Cup** — Real viscous fluid-advection physics (`Pour` + `Cut / Pull` tools) across Heart, Tulip & Rosetta patterns. Unlocks real checkout promo codes (`HEART10`, `LATTE15`, `MASTER25`).
- **Indian Cafe Menu (`₹` INR)** — Chikmagalur Filter Kaapi, Kulhad Chai, Araku V60, Pure Veg & Jain filters, Eggless Bakery, customizable modifiers, and `<FlexCarousel />` / `<FlowingMenu />` showcases.
- **Direct Checkout & Live Tracker (`/order`)** — UPI (`GPay`, `PhonePe`, `Paytm`, QR), 5% GST breakdown (CGST 2.5% + SGST 2.5%), optional GSTIN, WhatsApp order updates, and live KDS sync.
- **Table Reservations (`/reserve`)** — Visual zone cards, interactive table picker, grouped slots, and `<ReflectiveCard />` confirmation pass with `.ics` calendar export.
- **Digital Member Pass** — Upload a custom profile photo & name directly on the metallic `<ReflectiveCard />`.
- **Events & Pune Catering (`/events`)** — Filterable cuppings, indie nights & workshops with live seat progress and catering inquiry form.
- **Barista AI (`/api/barista-ai`)** — Smart local recommender that upgrades automatically to **Gemini 2.5 Flash** when `GEMINI_API_KEY` is set.
- **Admin Operations Portal (`/admin`, Demo PIN: `2026`)** — 1-tap Open/Close switch, Quick Actions, Recharts sales analytics, live KDS Kanban queue, Menu CRUD & 86'd toggles, floor manager, inventory, CRM & promos.

## Backend API Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service status, storage mode & record counts |
| `GET` / `POST` | `/api/menu` | List (filter by `category`, `jain`) or create menu items |
| `PATCH` / `DELETE` | `/api/menu/[id]` | Update price/sold-out status or delete menu item |
| `GET` / `POST` | `/api/orders` | List orders or place a validated order with GST + promo calc |
| `PATCH` | `/api/orders/[id]` | Advance KDS ticket status or toggle Rush flag |
| `GET` / `POST` | `/api/reservations` | List or book table reservations |
| `POST` | `/api/barista-ai` | AI drink/food recommender (Gemini 2.5 Flash or local fallback) |

> By default the backend persists to `data/quantzz-db.json` locally and uses a warm in-memory singleton on serverless platforms (Vercel). To persist across cold starts in production, connect **Neon Postgres** or **Upstash Redis** from the Vercel Marketplace and set `DATABASE_URL`.

## Local Setup
```powershell
npm.cmd install
npm.cmd run build
npm.cmd run start -- -H 0.0.0.0 -p 3000
```

## Deploy to Vercel
1. Push this repository to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add optional env vars (`GEMINI_API_KEY`, `DATABASE_URL`) and click **Deploy**.