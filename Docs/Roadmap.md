# Project Roadmap: LEGO Set Inventory & Missing Parts Tracker

## 1. Executive Summary & Core Concept
Rebuilding old, partially assembled, or mixed LEGO sets requires cross-referencing loose piles of bricks against instruction manuals to verify existing inventory and identify missing pieces. Doing this manually on paper or zooming into static PDF parts lists on a tablet is slow, tedious, and error-prone.

This application turns a tablet into an interactive, touch-friendly sorting dashboard. By entering a LEGO set number, the app automatically retrieves the official parts list, displays high-resolution images with required quantities, and allows the user to tap and check off pieces across multi-day sorting sessions—ultimately generating a clean shopping list of missing pieces for online ordering.

---

## 2. System Architecture

Because LEGO does not provide a public API for direct parts lookup, the architecture leverages **Rebrickable's free REST API** for official set inventories, paired with a zero-cost, serverless **GitHub Pages + Google Sheets** stack.

```text
┌─────────────────────────────────────────────────────────────────┐
│                  Tablet Browser (Installed PWA)                 │
│                    Hosted on GitHub Pages                       │
│                                                                 │
│  ┌──────────────┐    ┌──────────────────┐    ┌───────────────┐  │
│  │   React UI   │◄──►│  State Manager   │◄──►│  LocalStorage │  │
│  │ (Touch Grid) │    │  & Sync Queue    │    │ (Offline-1st) │  │
│  └──────────────┘    └────────┬─────────┘    └───────────────┘  │
└───────────────────────────────┼─────────────────────────────────┘
                                │
                 ┌──────────────┴──────────────┐
                 ▼                             ▼
┌─────────────────────────────────┐ ┌─────────────────────────────┐
│        Rebrickable API          │ │  Google Apps Script WebApp  │
│  (GET /sets/{set_num}/parts/)   │ │     (doGet & doPost API)    │
│                                 │ │              │              │
│  Returns: Part IDs, Colors,     │ │              ▼              │
│  Quantities, & Part Renders     │ │  ┌───────────────────────┐  │
└─────────────────────────────────┘ │  │     Google Sheet      │  │
                                    │  │  (Sets & Progress DB) │  │
                                    │  └───────────────────────┘  │
                                    └─────────────────────────────┘
```

### Architectural Pillars
1. **Frontend (Static PWA on GitHub Pages):**
   * Built with Vite, React, TypeScript, and Tailwind CSS.
   * Configured with `vite-plugin-pwa` (Service Worker + Web Manifest) so it can be installed directly onto a tablet's home screen and operate 100% offline while sorting at a table.
2. **Data Ingestion (Rebrickable API):**
   * Entering a set number (e.g., `77242-1`) queries Rebrickable to pull exact part numbers, color IDs, quantities, and clean PNG renders.
   * *Fallback:* Includes a manual JSON/CSV upload feature for custom lists or sets not found in the API.
3. **Dual-Layer Persistence (LocalStorage + Google Sheets):**
   * **Local-First (`localStorage`):** Every tap immediately updates the UI and saves locally in milliseconds—preventing lag and ensuring zero data loss if Wi-Fi drops.
   * **Cloud Sync (Google Apps Script + Google Sheets):** A lightweight Apps Script deployed as a Web App acts as a simple REST endpoint. It stores progress in a human-readable Google Sheet, enabling multi-day sessions and cross-device backups without complex authentication or database hosting costs.

---

## 3. Sprint-by-Sprint Implementation Plan

### Sprint 1: Data Schema & Serverless Backend Setup
**Goal:** Establish external data access and create a working, zero-cost cloud database via Google Sheets before writing frontend code.

* ✅ **Task 1.1: Rebrickable API Provisioning**
  * ✅ Created a free account at [Rebrickable.com](https://rebrickable.com/) and generated a v3 API Key.
* **Task 1.2: Google Sheet Database Design** ✅ *(Auto-created by `Code.gs` on first sync; create the empty Sheet)*
  * Create a new Google Sheet named `LEGO_Inventory_DB`.
  * ✅ **Tab 1 (`Sets`)** schema implemented: `Set_Num`, `Set_Name`, `Set_Img_URL`, `Total_Parts`, `Found_Parts`, `Status`, `Last_Updated`.
  * ✅ **Tab 2 (`Inventory`)** schema implemented: `Record_ID` (`SetNum_PartNum_ColorID`), `Set_Num`, `Part_Num`, `Part_Name`, `Color_Name`, `Color_Hex`, `Part_Img_URL`, `Qty_Required`, `Qty_Found`, `Is_Complete`.
* **Task 1.3: Google Apps Script REST API** ✅ *(Script written at `scripts/google-apps-script/Code.gs`; needs manual Deploy)*
  * Open *Extensions -> Apps Script* inside the Google Sheet.
  * ✅ Wrote `doGet(e)` function to return saved sets and part progress as JSON.
  * ✅ Wrote `doPost(e)` function to accept batch updates from the tablet app and upsert rows in the `Sets` and `Inventory` tabs.
  * Deploy the script as a **Web App** (*Execute as: Me*, *Who has access: Anyone*) and copy the generated Webhook URL into Settings.

---

### Sprint 2: Core PWA Scaffolding & Set Ingestion ✅
**Goal:** Generate the base web application in Antigravity, configure offline PWA capabilities, and successfully fetch/display a LEGO set's parts list.

* ✅ **Task 2.1: Project Scaffolding**
  * ✅ Initialized the Vite + React + TypeScript + Tailwind CSS project.
  * ✅ Configured `vite-plugin-pwa` with tablet-appropriate app icons, `display: "standalone"`, and runtime caching strategies for external part images.
* ✅ **Task 2.2: Settings & Configuration Drawer**
  * ✅ Built a clean Settings modal where the user inputs and saves their **Rebrickable API Key** and **Google Apps Script Web App URL** into `localStorage`.
* ✅ **Task 2.3: Set Lookup & Ingestion Service**
  * ✅ Built the "Add New Set" input bar on the home dashboard (automatically appending `-1` to set numbers if omitted).
  * ✅ Implemented pagination handling for the Rebrickable API so 100% of parts are fetched and normalized into local state.
  * ✅ Built a fallback JSON/CSV importer for manual lists (plus a built-in Demo Set).

---

### Sprint 3: Tablet Ergonomics & Checklist Experience ✅
**Goal:** Optimize the visual workspace for a large tablet screen, matching how physical bricks are sorted on a table.

* ✅ **Task 3.1: Touch-Friendly Parts Grid**
  * ✅ Designed responsive grid cards with large tap targets (`min-height: 48px` for interactive controls) aligned with `Docs/visual_ux_design_system.md`.
  * ✅ Displayed high-contrast part images on pure white (`#FFFFFF`) backgrounds, part numbers, LEGO stud color swatches, and a clear counter badge (e.g., `0 / 4`).
* ✅ **Task 3.2: Multi-Tap & Check-Off Mechanics**
  * ✅ **Single-quantity parts (`1x`):** Tapping anywhere on the card immediately marks it complete (`1 / 1`).
  * ✅ **Multi-quantity parts (`2x+`):** Tapping increments the count (`0/4` $\rightarrow$ `1/4` $\rightarrow$ `2/4`), with an explicit `-` button to fix accidental taps and a quick "Check All" button.
* ✅ **Task 3.3: Sorting, Filtering & Visual Hierarchy**
  * ✅ Added quick-filter tabs: **All**, **Missing**, and **Found**.
  * ✅ Added horizontally scrollable **Color Filter Pills** with LEGO stud swatches and piece counts.
  * ✅ Automatically dim completed cards and sink them to the bottom of the grid (toggleable) so remaining missing pieces stay front and center.

---

### Sprint 4: Cloud Sync Engine, Missing Parts Exporter & Deployment
**Goal:** Enable seamless multi-day progress saving, build the shopping list exporter for missing bricks, and deploy to GitHub Pages.

* ✅ **Task 4.1: Background Sync & Offline Queue**
  * ✅ Implemented 3-second debounced auto-sync, offline queue (auto-flushes on reconnect), and manual **"Sync Now"** button with visual status pills (`Saved Locally`, `Syncing...`, `Synced ✓`).
  * ✅ Added **"Pull from Cloud"** on the Set Dashboard and **"Pull Sheet"** inside each set to restore progress across tablets.
* ✅ **Task 4.2: Missing Parts Summary & Shopping Export**
  * ✅ Built the **"Export Missing Parts"** modal filtering all items where `Qty_Found < Qty_Required` with exact deficit counts.
  * ✅ Provided one-tap export formats:
    * ✅ **Readable Checklist / Copy to Clipboard** (for LEGO Pick a Brick).
    * ✅ **CSV Download** (for spreadsheet tracking).
    * ✅ **BrickLink Wanted List XML** (copy or download for instant bulk-uploading to BrickLink).
* **Task 4.3: GitHub Repository & GitHub Pages Deployment** *(Workflow ready; needs git push & live test)*
  * Push the codebase to a public GitHub repository.
  * ✅ Configured `vite.config.ts` with relative `base: './'` and added `.github/workflows/deploy.yml` to automatically build and deploy to **GitHub Pages** on every push to `main`.
  * Install the live URL onto the tablet's home screen and run an end-to-end test with a physical set.

---

### Sprint 5: Uncategorized Loose-Parts Inventory
**Goal:** Allow loose, unbuilt, and unknown-origin pieces to be logged, searched, counted, edited, and backed up independently from all named set inventories.

* **Task 5.1: Separate Loose-Parts Data Model**
  * Add a dedicated loose-parts collection to local IndexedDB storage.
  * Aggregate inventory by part number and exact LEGO color.
  * Store: `Record_ID`, `Part_Num`, `Part_Name`, `Color_ID`, `Color_Name`, `Color_Hex`, `Part_Img_URL`, `Quantity`, `Created_At`, and `Last_Updated`.
  * Use a stable record ID based on part number plus color ID so repeated entries update the existing lot instead of creating duplicates.
  * Keep loose-parts records fully separate from `LegoSet` and `LegoPart` set inventory records.

* **Task 5.2: Loose-Parts Dashboard**
  * Add an **Uncategorized Inventory** entry to the main dashboard navigation.
  * Show a responsive inventory grid with part image, part number, part name, color swatch, and aggregate quantity.
  * Add search by part number or part name and filter by color.
  * Add quantity controls for incrementing, decrementing, and setting a quantity.
  * Add lot removal with a confirmation dialog.
  * Add a clear empty-state action for adding the first loose part.

* **Task 5.3: Manual Rebrickable Part Search and Entry**
  * Reuse the existing Rebrickable API key and settings.
  * Add a search interface that accepts a LEGO part number and retrieves matching catalog details and available colors.
  * Let the user select one exact color and enter the physical quantity.
  * Let the user search again and quickly add multiple part/color lots in one session.
  * Handle unknown or failed catalog lookups with a manual fallback for part number, name, color name, and optional image URL.
  * Defer photo/AI recognition and barcode-style entry until after the basic manual workflow is proven.

* **Task 5.4: Dedicated Google Sheets Storage**
  * Add a `LooseParts` tab to the existing Google Sheet/database rather than mixing loose parts into the `Sets` or `Inventory` tabs.
  * Schema: `Record_ID`, `Part_Num`, `Part_Name`, `Color_ID`, `Color_Name`, `Color_Hex`, `Part_Img_URL`, `Quantity`, `Created_At`, `Last_Updated`.
  * Update the Apps Script with loose-parts sync actions:
    * `syncLooseParts` replaces or upserts the collection batch.
    * `deleteLoosePart` removes one record.
  * Use the existing webhook/settings connection, while keeping set synchronization and loose-parts synchronization independent.
  * Support manual sync and pull/restore for cross-device use.

* **Task 5.5: Offline and Export Behavior**
  * Apply the existing local-first and offline queue patterns to loose-parts changes.
  * Debounce cloud updates consistently with set inventory updates.
  * Provide copyable/checklist and CSV export formats for the loose-parts inventory.
  * Show clear sync status for local, syncing, synced, and error states.

* **Task 5.6: Verification and UX Acceptance**
  * Verify that identical part/color entries always merge into one loose-parts lot.
  * Verify that deleting or changing loose-parts data never affects set inventory.
  * Test offline entry, reconnect sync, cross-device pull, quantity decrements, duplicate prevention, and CSV export.
  * Keep the feature usable on a large tablet with the existing touch-target and visual hierarchy patterns.

### Explicitly Deferred from the Initial Loose-Parts Scope
* Container, box, drawer, or physical storage-location assignment.
* Photo/AI recognition for cataloging previously unknown pieces.
* Append-only transaction history or a dedicated loose-parts event log.
* Import/export of loose-parts data from the set CSV/JSON import workflow.