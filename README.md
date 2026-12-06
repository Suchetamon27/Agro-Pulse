# AgroPulse

Precision Farming & Smart Agriculture Platform built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui.

## Features
- **Dashboard**: Real-time Punjab micro-climate monitoring, local village Soil Health Monitor with interactive sensor simulation, AI Advisor, Carbon Shield sustainability rewards, Yield Guardian AI risk assessment, and Plant Doctor leaf diagnostics.
- **Field Map**: Interactive 2x2 NDVI satellite heatmap (`A1`, `A2`, `B1`, `B2`) with detailed sector inspection modals and agronomic recommendations.
- **Market Intelligence**: Real-time crop prices (`Rice`, `Wheat`, `Corn`), 7-day price trend charts, and Weather Scenario Simulator (`Normal`, `Drought`, `Flood`, `Heatwave`).
- **Produce Shop**: Direct farmer-to-buyer produce marketplace with live search, listing creation, and synced wallet checkout.
- **Seed & Tool Swap**: Peer-to-peer marketplace for seeds, tools, and equipment with rental/purchase requests and listing creation.
- **Financial Management**: Micro-insurance policies for active weather alerts, Expense Tracker, and live Profitability & ROI Estimator.
- **Community Q&A**: Farmer Q&A forum with automatic AI Expert answers, community replies, and upvoting.
- **Data Marketplace**: Agricultural telemetry stream exchange, category filters, earnings wallet with fund withdrawal, and data stream publishing.
- **Multilingual & Voice**: English, Hindi (`हिंदी`), and Punjabi (`ਪੰਜਾਬੀ`) support plus Voice Assistant navigation.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment

The project includes `vercel.json` for SPA route rewrites and runs completely out-of-the-box with local persistence (no required backend environment variables). Optionally set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` if connecting a Supabase backend.

```bash
npm run build
```
