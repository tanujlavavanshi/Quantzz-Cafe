# Quantzz Cafe — Full-Stack Showcase & Motion Blueprint

> **Brand Tagline:** *Precision Brews. Fluid Rhythm.*  
> **Goal:** A complete, live-interactive cafe web platform + Admin Operations Dashboard demonstrating everything a modern specialty cafe needs to run online — designed with an **Anime.js v4** dark-editorial kinetic aesthetic and **React Bits** natural, physics-based motion components.

---

## 1. Brand Identity & Design System (Anime.js v4 Inspired)

Quantzz blends **lab-grade specialty coffee precision** with **tactile, spring-physics warmth**.

### Color Palette
| Token | Hex | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#0A0A0C` | Primary obsidian background (animejs.com inspired) |
| `--bg-surface` | `#121216` | Cards, drawers, admin panels |
| `--bg-elevated` | `#1B1B22` | Modals, active states, hover surfaces |
| `--border-hairline` | `rgba(255,255,255,0.08)` | Precision architectural grid lines |
| `--text-primary` | `#F4EFE6` | Warm crema primary typography |
| `--text-muted` | `#9A948A` | Secondary copy, metadata |
| `--accent-amber` | `#E8A857` | Signature crema / espresso gold (primary CTA & highlights) |
| `--accent-ember` | `#FF5C39` | Kinetic pulse, live status, rush orders |
| `--accent-matcha` | `#6FE3A4` | Ready orders, vegan tags, success states |
| `--accent-cobalt` | `#5B8CFF` | Brew telemetry, analytical charts, cold bar tags |

### Typography
- **Display / Headings:** `Space Grotesk` or `Syne` (tight tracking `-0.03em`, bold geometric feel)
- **Body:** `Inter` (clean legibility across menus and admin tables)
- **Telemetry / Specs / Prices:** `JetBrains Mono` (`tabular-nums` for prices, extraction time, brew temp `93°C`, order timers)

### Signature Visual Motifs
- Architectural hairline grids with soft radial spotlight cursors.
- Precision coffee telemetry badges (`93°C · 9 BAR · 27s · 18g → 36g`).
- Subtle film-grain noise overlay (`Noise` component) at 2–3% opacity for tactile depth.
- Smooth scroll-synced Anime.js timelines that assemble elements as if pulling a shot.

---

## 2. Physics-Based Motion Architecture

We pair **Anime.js v4** (timeline choreography, staggers, springs, SVG path morphs) with **React Bits** components (copy-pasteable, source-first TypeScript + Tailwind motion primitives).

### Spring Physics Presets (`src/lib/springs.ts`)
| Preset | Mass | Stiffness | Damping | Feel / Use Case |
| --- | --- | --- | --- | --- |
| `snappy` | `0.8` | `420` | `28` | Buttons, nav pills, category toggles |
| `velvet` | `1.1` | `180` | `22` | Cards, drawers, cart sheet slides |
| `bouncy` | `0.9` | `320` | `16` | Add-to-cart badge pop, stamp cards, sparks |
| `heavy` | `1.8` | `140` | `24` | Hero containers, tilted showcase panels |

### React Bits Component Map (Working Components)
#### Text Animations
| Component | Where Used in Quantzz |
| --- | --- |
| `TextPressure` | Interactive hero wordmark **QUANTZZ** reacting to cursor proximity |
| `SplitText` | Section headlines & menu category headers revealed on scroll |
| `BlurText` | Hero subtitle & tasting notes entrance |
| `ShinyText` | "Live Roasting Batch" pill & signature drink badges |
| `DecryptedText` | Brew telemetry readouts (`93.2°C`, `LOT #042`, `ETHIOPIA`) |
| `RotatingText` | Hero descriptor cycling (`Espresso Bar` → `Roastery` → `All-Day Kitchen`) |
| `CountUp` | Admin KPI metrics, loyalty points, roasted kg counter |
| `ScrollVelocity` | Dual-direction marquee ticker of origins, awards, and cafe culture |

#### Interactive & Physics Components
| Component | Where Used in Quantzz |
| --- | --- |
| `Magnet` | Primary CTAs (`Order Now`, `Book a Table`, `Checkout`) pull gently toward cursor |
| `TiltedCard` | Signature drink spotlight cards with 3D spring tilt & glare |
| `SpotlightCard` | Menu item cards & admin stat cards with cursor-tracked radial light |
| `FlowingMenu` | Full-width interactive drink category browser with hover preview strip |
| `BounceCards` | Featured seasonal trio / barista picks fan stack |
| `ElasticSlider` | Bean roast level filter, sweetness/ice customization, tip slider |
| `Dock` | Floating macOS-style quick navigation bar (Home, Menu, Order, Book, Admin) |
| `GooeyNav` | Fluid morphing pill navigation between menu categories |
| `ClickSpark` | Subtle amber spark burst when adding an item or stamping a loyalty card |
| `StarBorder` | Animated glowing border on "Chef's Signature" & "Subscribe & Save" cards |
| `GlareHover` | Roastery bean bags & digital gift cards |
| `CircularGallery` | Drag-with-inertia gallery of cafe interior, latte art, and community events |
| `Masonry` | Instagram / community coffee wall with staggered physics layout |
| `StickerPeel` | Playful draggable Quantzz roastery batch stickers on the story page |

#### Ambient Backgrounds
| Component | Where Used in Quantzz |
| --- | --- |
| `DotGrid` | Hero interactive dot matrix that ripples away from the pointer |
| `Aurora` | Soft warm amber/obsidian shader glow behind the Hero & Loyalty sections |
| `Particles` | Subtle floating espresso/roast dust particles in the Roastery section |
| `GridMotion` | Tilted drifting wall of coffee photography behind the Community section |
| `Noise` | Subtle tactile film-grain layer across the site |

#### Anime.js v4 Choreography
- **Hero Entrance Timeline (`createTimeline`):** Staggered hairline grid draw → `QUANTZZ` letter reveal → SVG espresso portafilter/curve draw → live status pill pop → CTA spring settle.
- **2D Grid Stagger (`stagger`):** When switching menu categories, cards ripple outward from the clicked origin.
- **Brew Timer & Order Progress SVG:** Animated extraction curve & live progress ring in the order tracker.
- **Admin Live Pulse:** Subtle spring-scaled notification pulse when a new order enters the KDS queue.
- **Accessibility & Performance:** Respects `prefers-reduced-motion`, animates GPU-composited `transform`/`opacity` only, uses `createScope()` for clean React lifecycle cleanup.

---

## 3. Complete Feature Scope

### A. Customer-Facing Storefront (`/`)
1. **Live Cafe Header & Status**
   - Real-time Open/Closed badge synced with Admin settings.
   - Live estimated prep wait time (e.g., `~8–12 min`).
   - Quick switch to **Admin Demo Portal** so prospective cafe owners can test both sides live.
2. **Interactive Menu & Customization (`/menu`)**
   - Search + dietary filters (`Vegan`, `Vegetarian`, `Gluten-Free`, `Dairy-Free`, `Caffeine-Free`, `Bestseller`, `New`).
   - Category tabs with `GooeyNav` + `FlowingMenu` showcase mode.
   - Rich **Item Customizer Modal**: size (`8oz`, `12oz`, `16oz`), milk choice (`Whole`, `Oat`, `Almond`, `Coconut`, `Soy`), espresso shots (`+1`, `+2`, `Decaf`), sweetness (`0–100%` `ElasticSlider`), ice level, syrups/add-ons, special barista notes.
   - Smart "Pairs Well With" suggestions & tasting notes + caffeine/calorie metadata.
   - Real-time **Sold Out** state pushed instantly from Admin.
3. **Cart Drawer & Full Checkout Flow (`/order`)**
   - Order modes: **Pickup**, **Dine-In (Table QR #)**, **Local Delivery**.
   - Scheduled pickup time slots (`ASAP` or 15-min intervals).
   - Tip selector (`0%`, `10%`, `15%`, `20%`, custom) + Promo code engine (`QUANTZZ15`, `FIRSTBREW`, `MORNING10`).
   - Automatic tax & subtotal calculation.
   - **Live Order Tracker** (`Received` → `Queued` → `Brewing` → `Ready for Pickup` → `Completed`) with animated SVG progress and order code (e.g., `#QZ-408`).
4. **Table Reservations (`/reserve`)**
   - Visual **Cafe Floor Zone Picker**: *Window Bar*, *Roastery Lounge*, *Quiet Study Booths*, *Courtyard Patio*.
   - Date, time slot availability, party size (1–10), occasion tag (`Work`, `Date`, `Birthday`, `Meeting`), notes.
   - Instant booking confirmation card with reference ID and downloadable `.ics` calendar file.
5. **Roastery Shop & Subscriptions (`/roastery`)**
   - Whole bean bags with origin telemetry, process, altitude, tasting notes.
   - Grind selector (`Whole Bean`, `Espresso`, `Pour-Over`, `French Press`, `Cold Brew`).
   - One-time vs. Subscribe & Save (`15% off` · Weekly / Bi-weekly / Monthly).
6. **Loyalty & Rewards (`Quantzz Stamps`)**
   - Interactive digital stamp card (click/order to earn stamps with `ClickSpark`).
   - Redeemable rewards catalog (Free Espresso, Free Pastry, 250g Bean Bag).
   - Member tiers: *Sipper*, *Dialed-In*, *Roaster's Circle*.
7. **Events, Cuppings & Workshops (`/events`)**
   - Upcoming latte art throwdowns, sensory cuppings, jazz nights.
   - Live seat counter and 1-click RSVP form.
8. **Catering & Private Events**
   - Office coffee bar / pastry box quote request form with headcount, date, and package picker.
9. **Story, Baristas, Sourcing Map & Gallery**
   - Meet the team, direct-trade farm origins, `CircularGallery` + `Masonry` photo wall, `StickerPeel` batch labels.
10. **Footer & Info**
    - Hours, interactive address card, parking/Wi-Fi info (`Quantzz-Guest-5G`), FAQ accordion, newsletter signup.

### B. Admin Operations Dashboard (`/admin`)
> **Showcase Mode:** Storefront and Admin share a synchronized client store (`localStorage` + BroadcastChannel API) so placing an order or booking a table on the storefront immediately pops up inside Admin — even across two open browser tabs!

1. **Access Gate**
   - Demo login screen with pre-filled showcase credentials (`demo@quantzz.cafe` / PIN `2026`) and instant "Enter Demo Admin" button.
2. **Overview & Analytics (`/admin`)**
   - KPI cards with `CountUp` + sparklines: Today's Revenue, Orders Completed, Avg. Ticket Value, Active Tables, Prep Time Avg.
   - Hourly Revenue & Order Volume chart (Recharts).
   - Category Breakdown (Espresso, Cold Bar, Bakery, Kitchen, Beans).
   - Top 5 Sellers & Live Low-Stock Alerts.
3. **Kitchen / Barista Display System — KDS (`/admin/orders`)**
   - Real-time Kanban lanes: **New** → **Brewing** → **Ready** → **Completed**.
   - Elapsed prep timer per ticket (turns amber at 5 min, ember at 10 min).
   - Shows every modifier clearly (e.g., `Oat Milk · Extra Shot · 50% Sweet`).
   - One-click status advance, **Rush** toggle, cancel/refund action, print ticket preview.
4. **Menu & Availability Manager (`/admin/menu`)**
   - Full CRUD: add new item, edit price/description/tags/recipe notes, delete item.
   - Instant **1-Click "Sold Out" Toggle** (immediately disables item on the public menu).
   - Category & dietary filter management.
5. **Reservations & Floor Manager (`/admin/reservations`)**
   - Today's timeline list + table status grid (`Available`, `Reserved`, `Seated`, `Cleaning`).
   - Actions: Confirm, Seat Guests, Complete, Mark No-Show, Add Walk-In.
6. **Inventory & Roastery Stock (`/admin/inventory`)**
   - Track green/roasted beans (kg), milks (L), syrups, cups, pastries.
   - Visual stock progress bars, reorder threshold alerts, quick restock button (`+10 units`).
7. **Customers & Loyalty CRM (`/admin/customers`)**
   - Searchable customer list with order count, lifetime spend, loyalty tier, manual stamp adjustment.
8. **Events, Catering & Promo Codes (`/admin/marketing`)**
   - Manage event RSVPs & seat capacity.
   - View/approve catering inquiry leads.
   - Create/toggle promo codes (`percent` or `fixed`, min order, active toggle).
9. **Staff Shifts & Cafe Settings (`/admin/settings`)**
   - Store **Open / Closed** master switch & **Live Wait Time** override.
   - Editable announcement banner (e.g., *"Fresh Ethiopian Yirgacheffe dropped today!"*).
   - Operating hours, tax rate, delivery radius/fee, Wi-Fi info, sound alerts toggle, Reset Demo Data button.

---

## 4. Sample Menu — Quantzz Cafe

### ☕ Espresso & Quantum Signatures
| Item | Description | Price | Tags | Telemetry |
| --- | --- | --- | --- | --- |
| **Quantum Espresso** | Double shot of house Zenith blend — dark cacao, blood orange, velvet finish | `$4.00` | `Vegan`, `Bestseller` | `93°C · 18g→36g · 28s` |
| **Smoked Maple Cortado** | Double ristretto, textured oat or whole milk, torch-smoked Vermont maple, sea salt | `$5.75` | `Bestseller`, `Signature` | `1:1 Ratio · 130ml` |
| **Quantzz Quantum Tonic** | Chilled espresso floated over elderflower tonic, yuzu peel & rosemary mist | `$6.50` | `Vegan`, `Signature` | `Cold · 150mg Caffeine` |
| **Velvet Flat White** | Silky micro-foam over balanced double ristretto, caramel-forward sweetness | `$5.25` | `Classic` | `60°C · 160ml` |
| **Cardamom Pistachio Latte** | Roasted pistachio praline, crushed green cardamom, house espresso, oat milk | `$6.75` | `Vegan`, `New`, `Signature` | `280ml · Nutty & Spiced` |
| **Brown Butter Vanilla Latte** | House-made browned butter Madagascar vanilla bean syrup, double shot | `$6.25` | `Vegetarian` | `280ml · Comfort` |
| **Black Sesame Cloud Cold Brew** | 18-hour slow-steep cold brew topped with airy roasted black sesame foam | `$6.95` | `Bestseller`, `Signature` | `18h Steep · 210mg` |
| **Decaf Swiss Water Americano** | Full-bodied chocolatey decaf espresso lengthened with filtered hot water | `$4.50` | `Caffeine-Free`, `Vegan` | `92°C · 0% Caffeine` |

### 🫖 Pour-Over & Single Origin
| Item | Origin / Process | Tasting Notes | Price | Tags |
| --- | --- | --- | --- | --- |
| **V60 Ethiopia Yirgacheffe** | Gedeb · Washed · 2,100m | Jasmine, bergamot, white peach | `$7.00` | `Vegan`, `Seasonal` |
| **Origami Colombia Pink Bourbon** | Huila · Honey · 1,850m | Pink lemonade, strawberry, panela | `$7.50` | `Vegan`, `Rare Lot` |
| **Kalita Wave Guatemala Antigua** | Volcanic · Washed · 1,600m | Milk chocolate, toasted almond, fig | `$6.50` | `Vegan`, `Classic` |

### 🍵 Matcha, Tea & Cold Bar
| Item | Description | Price | Tags |
| --- | --- | --- | --- |
| **Ceremonial Uji Matcha Latte** | Hand-whisked first-harvest Kyoto matcha over creamy oat milk | `$6.50` | `Vegan`, `Bestseller` |
| **Strawberry Yuzu Matcha Cloud** | Layered fresh strawberry compote, sparkling yuzu, whisked matcha top | `$7.25` | `Vegan`, `New` |
| **Spiced Masala Chai** | Slow-simmered Assam black tea, ginger, cloves, star anise, cinnamon | `$5.50` | `Vegetarian` |
| **Hibiscus Blood Orange Spritz** | Botanical iced hibiscus infusion, pressed blood orange, sparkling mineral water | `$5.25` | `Vegan`, `Caffeine-Free` |

### 🥐 Artisan Bakery & Viennoiserie
| Item | Description | Price | Tags |
| --- | --- | --- | --- |
| **Twice-Baked Almond Croissant** | Flaky laminated butter croissant, toasted almond frangipane, powdered sugar | `$5.50` | `Vegetarian`, `Bestseller` |
| **Espresso Salted Caramel Kouign-Amann** | Caramelized Breton pastry with espresso-infused dark sugar glaze | `$5.75` | `Vegetarian`, `Signature` |
| **Cardamom Knot Bun** | Swedish-style braided brioche twisted with freshly ground cardamom | `$4.95` | `Vegetarian` |
| **Vegan Dark Choc Banana Loaf** | Moist spelt-flour banana bread studded with 70% dark chocolate chunks | `$4.75` | `Vegan` |
| **Pistachio Raspberry Cruffin** | Croissant-muffin filled with silky pistachio cream & tart raspberry jam | `$6.25` | `Vegetarian`, `New` |

### 🍳 All-Day Kitchen & Brunch
| Item | Description | Price | Tags |
| --- | --- | --- | --- |
| **Truffle Whipped Ricotta Tartine** | Charred sourdough, lemon-truffle ricotta, roasted mushrooms, soft poached egg | `$14.50` | `Vegetarian`, `Bestseller` |
| **Miso Avocado Toast** | Country levain, smashed avocado, white miso glaze, chili crisp, sesame, microgreens | `$13.00` | `Vegan` |
| **Smoked Salmon Brioche Fold** | Cold-smoked salmon, herbed crème fraîche, soft scrambled eggs, capers, dill | `$16.50` | `Protein-Rich` |
| **Crispy Halloumi & Hot Honey Bowl** | Seared halloumi, farro, roasted sweet potato, kale, pomegranate, chili honey | `$15.50` | `Vegetarian`, `Signature` |
| **Acai & Matcha Crunch Granola Bowl** | Blended organic acai, seasonal berries, house pistachio-matcha granola | `$12.50` | `Vegan`, `Gluten-Free` |

### 📦 Roastery Beans & Merch
| Item | Description | Price | Tags |
| --- | --- | --- | --- |
| **Zenith House Blend (250g)** | Espresso/filter daily driver — dark chocolate, toasted hazelnut, orange zest | `$18.00` | `Subscription -15%` |
| **Lot #042 Ethiopia Gedeb (250g)** | Light roast single origin — jasmine, bergamot, juicy stone fruit | `$22.00` | `Limited Lot` |
| **Quantzz Cold Brew Concentrate (500ml)** | Makes 6–8 iced drinks at home; smooth, zero bitterness | `$14.00` | `Ready to Pour` |
| **Quantzz Matte Ceramic Tumbler (12oz)** | Double-wall matte obsidian cup with leak-proof sip lid | `$28.00` | `Merch` |

### Customization Modifiers
- **Size:** `8oz` (`+$0.00`), `12oz` (`+$0.75`), `16oz` (`+$1.25`)
- **Milk:** `Whole` (`+$0.00`), `Oat` (`+$0.75`), `Almond` (`+$0.75`), `Coconut` (`+$0.75`), `Soy` (`+$0.50`)
- **Shots:** `Standard`, `Extra Shot (+$1.25)`, `Double Extra (+$2.25)`, `Decaf (+$0.00)`
- **Syrups & Add-ons:** `Vanilla (+$0.60)`, `Smoked Maple (+$0.75)`, `Pistachio (+$1.00)`, `Cold Foam (+$1.25)`, `Espresso Whip (+$1.00)`
- **Sweetness:** `0% · 25% · 50% · 75% · 100%` (controlled by `ElasticSlider`)

---

## 5. Sample Seed Data (For Live Showcase)

### Demo Cafe Profile
- **Name:** Quantzz Cafe & Roastery
- **Address:** 412 Kinetic Lane, Arts District
- **Hours:** Mon–Fri `07:00 – 20:00` · Sat–Sun `08:00 – 21:00`
- **Phone:** `+1 (555) 204-8890`
- **Email:** `hello@quantzz.cafe`
- **Wi-Fi:** `Quantzz-Guest-5G`

### Sample Promo Codes
- `QUANTZZ15` — 15% off orders over `$15`
- `FIRSTBREW` — `$3.00` off first order
- `MORNING10` — 10% off bakery + coffee combos

### Sample Live KDS Orders (Pre-loaded in Admin)
- `#QZ-401` · *Maya Lin* · Pickup · **New** — Cardamom Pistachio Latte (Oat, 50% Sweet), Almond Croissant
- `#QZ-402` · *Devon Brooks* · Table 4 (QR) · **Brewing** — Quantzz Quantum Tonic (Extra Shot), Miso Avocado Toast
- `#QZ-403` · *Sora Patel* · Pickup · **Brewing** — Ceremonial Uji Matcha Latte (Oat), Pistachio Raspberry Cruffin
- `#QZ-404` · *Liam O'Connor* · Pickup · **Ready** — V60 Ethiopia Yirgacheffe, Cardamom Knot Bun

### Sample Upcoming Events
1. **Sensory Cupping: East Africa Harvest** — Saturday, 11:00 AM (`6 / 12 seats left`) · Free RSVP
2. **Friday Night Latte Art Throwdown** — Next Friday, 6:30 PM (`9 / 24 seats left`) · `$5` entry
3. **Home Espresso Dial-In Workshop** — Sunday, 2:00 PM (`3 / 8 seats left`) · `$45`

### Sample Low-Stock Alerts
- **Oat Milk (Barista Edition)** — `4L / 20L` (Reorder soon)
- **Ethiopia Gedeb Green Beans** — `2.1kg / 12kg` (Low lot)
- **12oz Compostable Cups** — `140 / 500` (OK)

---

## 6. Recommended Tech Stack & Project Structure

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom properties
- **Motion:** `animejs` v4 + `framer-motion` (spring physics) + custom React Bits components
- **Charts & Icons:** `recharts` + `lucide-react`
- **Validation:** `zod`
- **State (Phase 1 Showcase):** React Context / Zustand + `localStorage` + `BroadcastChannel` for instant cross-tab Storefront ↔ Admin sync
- **Production Upgrade Path (Phase 2):** Neon Postgres + Drizzle ORM, Stripe Checkout, Auth (Clerk / Better Auth), Resend transactional emails, Vercel deployment

```text
quantzz-cafe/
├── QUANTZZ_CAFE_BLUEPRINT.md
├── package.json
└── src/
    ├── app/
    │   ├── layout.tsx              # Fonts, dark obsidian theme, Noise, global Dock
    │   ├── page.tsx                # Showcase Landing (Hero, FlowingMenu, Story, Events)
    │   ├── menu/page.tsx           # Full interactive menu + Customizer modal
    │   ├── order/page.tsx          # Cart checkout + Live order tracker
    │   ├── reserve/page.tsx        # Floor-plan table reservation flow
    │   ├── roastery/page.tsx       # Beans, grind selector & subscriptions
    │   ├── events/page.tsx         # Workshops, cuppings & catering inquiry
    │   └── admin/
    │       ├── layout.tsx          # Protected Admin sidebar shell & live alerts
    │       ├── page.tsx            # Overview KPIs + Revenue charts
    │       ├── orders/page.tsx     # Live KDS Kanban queue
    │       ├── menu/page.tsx       # Menu CRUD + Sold Out toggles
    │       ├── reservations/page.tsx
    │       ├── inventory/page.tsx
    │       ├── customers/page.tsx
    │       ├── marketing/page.tsx  # Events, catering & promo codes
    │       └── settings/page.tsx   # Hours, Open/Closed switch, Demo reset
    ├── components/
    │   ├── motion/                 # React Bits physics components + Anime.js hooks
    │   │   ├── TextPressure.tsx
    │   │   ├── SplitText.tsx
    │   │   ├── BlurText.tsx
    │   │   ├── ShinyText.tsx
    │   │   ├── DecryptedText.tsx
    │   │   ├── RotatingText.tsx
    │   │   ├── CountUp.tsx
    │   │   ├── ScrollVelocity.tsx
    │   │   ├── Magnet.tsx
    │   │   ├── TiltedCard.tsx
    │   │   ├── SpotlightCard.tsx
    │   │   ├── FlowingMenu.tsx
    │   │   ├── BounceCards.tsx
    │   │   ├── ElasticSlider.tsx
    │   │   ├── Dock.tsx
    │   │   ├── GooeyNav.tsx
    │   │   ├── ClickSpark.tsx
    │   │   ├── StarBorder.tsx
    │   │   ├── GlareHover.tsx
    │   │   ├── CircularGallery.tsx
    │   │   ├── Masonry.tsx
    │   │   ├── StickerPeel.tsx
    │   │   ├── DotGrid.tsx
    │   │   ├── Aurora.tsx
    │   │   ├── Particles.tsx
    │   │   ├── GridMotion.tsx
    │   │   └── Noise.tsx
    │   ├── storefront/             # Menu grid, Customizer modal, Cart drawer, Tracker
    │   └── admin/                  # KDS board, Charts, Inventory bars, Floor grid
    ├── data/
    │   └── seed.ts                 # Quantzz menu, orders, inventory, events, promos
    ├── lib/
    │   ├── springs.ts              # Shared Anime.js + Motion spring physics presets
    │   └── utils.ts
    └── store/
        └── useQuantzzStore.ts      # Synchronized Storefront + Admin state engine
```

---

## 7. Build Roadmap

- [ ] **Phase 1 — Foundation & Design Tokens:** Scaffold Next.js app, Tailwind theme, fonts, `springs.ts`, and `useQuantzzStore.ts` with seeded Quantzz data + cross-tab sync.
- [ ] **Phase 2 — Motion Library:** Build all core Anime.js v4 + React Bits physics components in `src/components/motion/`.
- [ ] **Phase 3 — Customer Storefront:** Hero timeline, Interactive Menu + Customizer modal, Cart Drawer, Checkout + Live Tracker, Reservations floor picker, Roastery & Subscriptions, Loyalty card, Events & Catering.
- [ ] **Phase 4 — Admin Dashboard (`/admin`):** Auth gate, Analytics KPIs & charts, KDS Kanban board, Menu CRUD + Sold-Out sync, Reservations, Inventory, CRM, Promos & Settings.
- [ ] **Phase 5 — Polish & QA:** Mobile responsiveness, reduced-motion checks, 60fps animation verification, live end-to-end test (place order → advance in KDS → see live tracker update).

---

*Ready to build when you give the green light — let me know if you want to tweak the cafe name, palette, currency (e.g., USD / INR / EUR), menu items, or add any custom features!*
