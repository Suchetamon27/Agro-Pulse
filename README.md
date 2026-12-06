# 🌾 AgroPulse - Modern Agricultural Intelligence Platform

> Empowering farmers with AI-driven insights, real-time micro-climate monitoring, precision NDVI mapping, financial tools, and community exchange.

![React](https://img.shields.io/badge/React-18.3-20232a?style=flat-square&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.x-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-000000?style=flat-square&logo=vercel&logoColor=white)

---

## 🚀 Overview

**AgroPulse** is a comprehensive agricultural monitoring and farm management platform built to help farmers make data-driven decisions, protect crops from weather and pest risks, and maximize profitability. Combining real-time micro-climate telemetry, interactive NDVI field mapping, AI-powered crop diagnostics, financial planning, and peer-to-peer marketplaces, AgroPulse runs seamlessly out of the box on Vercel with full client-side persistence (`localStorage`) and optional Supabase backend integration.

---

## 🔗 Live Project Link

- **GitHub Repository**: https://github.com/Suchetamon27/Agro-Pulse
- **Vercel Deployment**: [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSuchetamon27%2FAgro-Pulse) *(Add your live `*.vercel.app` URL here after deployment finishes)*

---

## 🎯 Mission

To bridge the technology gap in agriculture by giving farmers accessible, intelligent, and localized tools that boost crop productivity, lower climate & pest risks, and strengthen local farming communities.

---

## ✨ Features

### 🌡️ Real-Time Micro-Climate Monitoring & Dashboard
- **Live Weather & Soil Telemetry**: Tracks Punjab region temperature, air humidity, and soil moisture with one-click **Simulate Sensor** updates across local village nodes.
- **Soil Health Monitor**: Color-coded village sensor readings (`Critical`, `Low`, `Medium`, `Good`, `Excellent`).
- **AI Advisor**: Generates tailored irrigation, micro-climate, crop protection, and micronutrient recommendations based on live sensor metrics.
- **Carbon Shield**: Calculates water efficiency, soil health, and sustainability scores, letting farmers exchange earned Carbon Credits into their AgroPulse wallet.
- **Yield Guardian AI**: Runs risk assessments across farm sectors and surfaces active severity-based alerts (`Heatwave`, `Drought`, `Pest`, `Frost`).

### 🗺️ Field Map & NDVI Analysis
- **Satellite Field View**: Interactive 2×2 sector heatmap (`A1`, `A2`, `B1`, `B2`) with NDVI health legend, compass, and scale bar.
- **Sector Inspection Modal**: Click any sector to inspect NDVI index, soil moisture, temperature, and agronomic recommendations.

### 🔬 Plant Doctor (AI Vision)
- **Leaf Disease Diagnostics**: Upload any plant leaf photo for instant client-side chlorophyll/lesion analysis, treatment guidance, and confidence scoring.
- **Diagnosis History & Voice Trigger**: View past leaf diagnoses with timestamps or trigger uploads via voice command.

### 📈 Market Intelligence
- **Live Mandi Prices & 7-Day Forecasts**: Interactive Recharts trend charts for **Rice (Basmati)**, **Wheat**, and **Corn (Maize)**.
- **Weather Scenario Simulator**: Preview how `Normal`, `Drought`, `Flood`, and `Heatwave` conditions shift crop prices and 7-day projections.

### 💰 Financial Management
- **Micro-Insurance**: One-tap weather protection policies for active frost/pest alerts integrated with the shared AgroPulse wallet.
- **Expense Tracker**: Log and categorize farming costs (`Seeds`, `Fertilizer`, `Labor`, `Equipment`, `Irrigation`, `Pesticide`, `Other`).
- **Profitability Estimator**: Syncs live logged expenses with expected crop yield and market rates to calculate Net Profit/Loss, ROI, Profit Margin, and Break-even yield.

### 🛒 Produce Shop & 🔄 Seed & Tool Swap
- **Produce Shop**: Direct crop marketplace with real-time search, `+ Sell Produce` listing creation, and synced wallet checkout.
- **Seed & Tool Swap**: Peer-to-peer marketplace to buy, sell, or rent seeds, hand tools, and farm equipment with category filtering and swap requests.

### 👥 Community Q&A & 🏪 Data Marketplace
- **Community Q&A**: Ask farming questions, receive automated contextual **AI Expert** answers within 3 seconds, post farmer replies, and upvote helpful threads.
- **Data Marketplace**: Discover nearby farm telemetry providers, filter by category (`Soil Health`, `Pest Monitoring`, `Irrigation Efficiency`, `Yield History`), publish your own data stream, and withdraw earnings.

### 🎤 Voice Assistant, Multi-Language & Offline Mode
- **Hands-Free Voice Navigation**: Use voice commands (`Weather`, `Market`, `Doctor`, `Map`, `Shop`, `Community`, `Financial`, `Swap`) from the top bar or Plant Doctor.
- **Multi-Language Support**: Instant switching between **English**, **Hindi (हिंदी)**, **Punjabi (ਪੰਜਾਬੀ)**, and **Bengali (বাংলা)** powered by `react-i18next`.
- **Offline-First Persistence**: Core workflows work offline using `localStorage` with an automatic `Online` / `Offline` status indicator.

---

## 🎬 App Routes

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | Dashboard | Micro-climate, Soil Health Monitor, AI Advisor, Carbon Shield, Yield Guardian AI, Plant Doctor |
| `/map` | Field Map | Interactive NDVI satellite heatmap & sector detail modals |
| `/market` | Market Intelligence | Crop prices, 7-day trend charts & weather scenario simulator |
| `/shop` | Produce Shop | Buy & sell harvested crops with wallet balance sync |
| `/swap` | Seed & Tool Swap | Peer-to-peer seed, tool & equipment exchange |
| `/financial` | Financial Management | Micro-insurance, expense tracker & profitability/ROI calculator |
| `/community` | Community Q&A | Farmer Q&A feed with AI Expert answers & upvoting |
| `/marketplace` | Data Marketplace | Telemetry provider discovery, earnings wallet & stream publishing |
| `/settings` | Settings | Farm profile, crop preferences, alert toggles & demo data reset |

---

## 🚀 Installation

### Prerequisites
- **Node.js** `18.x` or higher
- **npm** `9.x` or higher (or `pnpm`)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/Suchetamon27/Agro-Pulse.git
   cd Agro-Pulse
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Optional environment variables**  
   All features work out of the box without a backend. If you want to connect a Supabase project, copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Run unit & integration tests**
   ```bash
   npm test
   ```

6. **Build for production**
   ```bash
   npm run build
   ```

---

## 🛠️ Tech Stack

- **Frontend**: React `18.3`, TypeScript `5.9`, Vite `5`, Tailwind CSS `3.4`, shadcn/ui (Radix UI), Lucide Icons, Recharts, Sonner
- **State & Persistence**: Local-first persistence (`src/lib/agroStore.ts`) + Open-Meteo weather fallback
- **Optional Backend**: Supabase (`@supabase/supabase-js`, PostgreSQL migrations & Edge Functions in `supabase/`)
- **Internationalization**: `i18next` & `react-i18next` (`English`, `हिंदी`, `ਪੰਜਾਬੀ`, `বাংলা`)
- **Testing & CI**: `Vitest`, `React Testing Library`, `jsdom`, and GitHub Actions CI (`.github/workflows/ci.yml`)
- **Deployment**: Vercel (`vercel.json` SPA rewrites & security headers)

---

## 📁 Project Structure

```text
Agro-Pulse/
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── aerial_crop_scan.jpg
│       ├── farmer_tablet.jpg
│       └── hero_farmland.jpg
├── src/
│   ├── components/
│   │   ├── common/          # LanguageSwitcher, OfflineIndicator, VoiceAssistant, PageMeta
│   │   ├── dashboard/       # AIAdvisor, AlertPanel, CarbonShield, ClimateWidget, PlantDoctor, SoilHealthMap
│   │   ├── financial/       # ExpenseTracker, MicroInsurance, ProfitabilityEstimator
│   │   ├── layout/          # AppLayout (AgroPulse sidebar, mobile drawer, topbar)
│   │   ├── marketplace/     # FarmerList, WalletCard
│   │   └── ui/              # shadcn/ui Radix primitives
│   ├── db/                  # Optional Supabase client & API with local fallbacks
│   ├── hooks/               # Custom React hooks
│   ├── i18n/                # Multilingual translations (en, hi, pa)
│   ├── lib/                 # agroStore.ts (client persistence & simulation engine)
│   ├── pages/               # Dashboard, Map, MarketIntelligence, Shop, SeedToolSwap, Financial, Community, Marketplace, Settings
│   ├── App.tsx
│   ├── main.tsx
│   └── routes.tsx
├── supabase/
│   ├── functions/           # Edge Functions reference
│   └── migrations/          # SQL schema & seed data
├── .env.example
├── package.json
├── tailwind.config.js
├── vercel.json
└── vite.config.ts
```

---

## 🤝 Contributing

Contributions are always welcome!

1. Fork the project.
2. Create your feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m "Add amazing feature"`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

---

<p align="center">
  Made with ❤️ for farmers worldwide<br/>
  ⭐ Star us on GitHub — it motivates us a lot!<br/><br/>
  © AgroPulse Tech 2026. All rights reserved.
</p>
