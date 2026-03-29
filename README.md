<div align="center">

# RARE EASE
### Wear The Rare. Feel The Ease.

**A production-grade luxury fashion e-commerce platform**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Ready-green?style=flat-square&logo=supabase)](https://supabase.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Integrated-blue?style=flat-square)](https://razorpay.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-purple?style=flat-square)](https://www.framer.com/motion/)

</div>

---

## Overview

Rare Ease is a cinematic, production-ready luxury streetwear e-commerce application. Built with a premium overlay-based SPA architecture, it delivers a seamless shopping experience across all devices.

**150+ products across 6 categories. Full checkout flow. Secure payments.**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Custom CSS + Tailwind utilities |
| Animation | Framer Motion + CSS animations |
| State | Zustand (with persistence) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Payments | Razorpay (with webhook verification) |
| Fonts | Bebas Neue · Cormorant Garamond · Montserrat |

---

## Features

### Storefront
- Cinematic hero with animated headlines
- Infinite marquee strip
- 6-column collection grid with hover effects
- Featured product with zoom gallery (7 images + 1 video)
- Brand story section
- Process section
- Custom enquiry form

### Shopping Experience
- Full-screen category overlay per collection
- Full collection browse (150+ products, all categories)
- Product detail overlay with zoom, reviews, accordions
- Cart drawer with real-time updates
- Wishlist panel
- Search overlay with live results

### Navigation & UI
- Custom dual cursor (dot + ring)
- Sticky navbar with blur-on-scroll
- Collections dropdown with all 6 categories
- Account panel
- Notification panel
- Order tracking overlay
- Mobile bottom navigation bar
- Toast notifications

### E-Commerce
- Persistent cart (localStorage)
- Wishlist management
- Size variant selector with inventory awareness
- Checkout overlay with address form
- Razorpay payment integration

### Legal Pages (7 policies)
- Privacy Policy
- Terms & Conditions
- Returns & Refunds Policy
- Shipping Policy
- Cancellation Policy
- Cookie Policy
- Disclaimer

### Security & Backend
- Row Level Security (RLS) on all Supabase tables
- Server-side price validation
- Inventory reservation system
- Razorpay signature verification (NEVER trusted from client)
- Webhook handler for payment events
- Service role key only used server-side

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
│       ├── products/
│       ├── reviews/
│       ├── orders/
│       ├── wishlist/
│       └── payments/
│           ├── create/      # Create Razorpay order
│           ├── verify/      # Verify payment signature
│           └── webhook/     # Razorpay webhook handler
├── components/
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── Collections.tsx
│   ├── FeaturedProduct.tsx
│   ├── CategoryOverlay.tsx
│   ├── FullCollectionOverlay.tsx
│   ├── ProductOverlay.tsx
│   ├── CartDrawer.tsx
│   ├── WishlistPanel.tsx
│   ├── CheckoutOverlay.tsx
│   ├── SearchOverlay.tsx
│   ├── AccountPanel.tsx
│   ├── StaticPageOverlay.tsx
│   └── ... (25 total components)
├── store/
│   ├── cartStore.ts
│   ├── wishlistStore.ts
│   └── uiStore.ts
├── lib/
│   ├── mockData.ts        # 150 products, 6 categories
│   ├── supabase.ts
│   ├── supabaseServer.ts
│   └── razorpay.ts
├── types/
│   └── index.ts
└── styles/
    ├── globals.css
    └── responsive.css
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/rareease.git
cd rareease
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
# Supabase — supabase.com → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Razorpay — dashboard.razorpay.com → Settings → API Keys
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_WEBHOOK_SECRET=xxxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Contact
NEXT_PUBLIC_WHATSAPP_NUMBER=919999999999

# Admin
ADMIN_PASSWORD=your-secure-admin-password-here
```

### 4. Set up the database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor → New Query**
3. Go to **SQL Editor → New Query**, paste and run **`rareease-schema.sql`** first, then **`rareease-migrations.sql`**

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Payment Flow

```
User clicks "Pay"
  → POST /api/payments/create
      ├── Validate inputs server-side
      ├── Verify prices against DB
      ├── Validate coupon (if any)
      ├── Create Razorpay order (online) or confirm directly (COD)
      └── COD only: decrement inventory + coupon usage

  → Razorpay modal (client)
  → User completes payment

  → POST /api/payments/verify ← CRITICAL
      ├── Verify HMAC signature
      ├── Mark order paid + status → processing
      ├── Decrement inventory for each item
      └── Increment coupon usage (if applied)

  → POST /api/payments/webhook ← SAFETY NET
      ├── Verify webhook signature
      ├── Handle payment.captured (idempotent)
      └── Handle payment.failed → mark order failed
```

---

## Test Payment (Razorpay Test Mode)

```
Card:   4111 1111 1111 1111
Expiry: Any future date
CVV:    Any 3 digits
OTP:    1234
```

---

## Design System

```css
--black:    #000000   /* Primary background */
--white:    #F9F9F7   /* Primary text */
--sage:     #C3CE94   /* Accent / CTA */
--blush:    #FEBDA6   /* Wishlist / alerts */
--warm:     #D9D2C5   /* Neutral warm */
--gray:     #1a1a1a   /* Card backgrounds */
--mid-gray: #888888   /* Secondary text */
```

---

## Categories

| ID | Name | Products |
|---|---|---|
| cat-1 | Men's Oversized T-Shirt | 25 |
| cat-2 | Women's Oversized T-Shirt | 25 |
| cat-3 | Men's Sleeveless T-Shirt | 25 |
| cat-4 | Women's Sleeveless T-Shirt | 25 |
| cat-5 | Men's Combo | 25 |
| cat-6 | Women's Combo | 25 |

---

## Deployment

```bash
# Build
npm run build

# Deploy to Vercel
npx vercel --prod
```

Set all environment variables in Vercel dashboard. Update Razorpay webhook URL to your production domain.

---

## License

Private — All rights reserved. © 2025 Rare Ease.

---

<div align="center">
  <i>Built with precision. Worn with ease.</i>
</div>