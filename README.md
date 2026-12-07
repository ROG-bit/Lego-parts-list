# LEGO Parts List (PWA)

A fast, tablet-first, offline-capable Progressive Web App (PWA) for checking off physical LEGO parts against a set's official inventory and exporting missing pieces to order online.

## Features
- **Set Dashboard:** Add sets by Rebrickable set number (auto-appends `-1` if omitted) and fetch the complete inventory, including minifigure parts; import custom JSON/CSV part lists, or load a built-in demo set.
- **Safe Inventory Refresh:** Refresh a saved set from Rebrickable or re-import a matching custom set; review added, removed, and quantity-changed parts before applying, while preserving found quantities for matching parts.
- **Tablet-Optimized Checklist Grid:** Large touch targets (`+1`, `-1`, and `Mark All`), color swatches, high-res part images, and visual dimming/sorting for completed parts.
- **Filters:** Filter by `All`, `Remaining`, or `Completed`, by Color, or by Part ID / Name search.
- **Offline-First Persistence:** Instant updates saved to `IndexedDB` (with `localStorage` settings) + `vite-plugin-pwa` service worker caching for app assets and part images.
- **Missing Parts Export:** One-click modal to copy a text list, download CSV, or copy/download **BrickLink Wanted List XML**.
- **Google Sheets Cloud Sync (Optional):** Sync progress (`Set_ID`, `Part_Num`, `Color`, `Qty_Required`, `Qty_Found`, `Status`, `Updated_At`) via Google Apps Script Web App.

## Local Development
```bash
npm install
npm run dev
```

## Build for GitHub Pages
`vite.config.ts` is configured with `base: './'` so the static `dist/` output works at root or under `/<repo-name>/`:
```bash
npm run build
```

## Setup Instructions

### 1. Rebrickable API Key
1. Sign in to [Rebrickable](https://rebrickable.com/api/) and generate a free API key (**Profile → Settings → API**).
2. Open **Settings** in the app and paste your API key (stored only in your browser's `localStorage`).

### 2. Google Sheets Sync (Optional)
1. Create a new Google Sheet and open **Extensions → Apps Script**.
2. Open **Settings** in the app, expand **Google Apps Script Template (`Code.gs`)**, and click **Copy `Code.gs`**.
3. Paste into `Code.gs`, then click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Copy the `/exec` Web App URL and paste it into **Settings → Google Apps Script Webhook URL**.
