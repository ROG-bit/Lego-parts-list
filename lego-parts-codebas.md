This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
.github/
  workflows/
    deploy.yml
Docs/
  Roadmap.md
  visual_ux_design_system.md
public/
  apple-touch-icon.svg
  favicon.svg
  pwa-192x192.svg
  pwa-512x512.svg
scripts/
  google-apps-script/
    Code.gs
src/
  components/
    ExportMissingModal.tsx
    ModalDialog.tsx
    PartCard.tsx
    PartsChecklist.tsx
    PartZoomModal.tsx
    ScanPartsModal.tsx
    SetDashboard.tsx
    SettingsModal.tsx
  services/
    geminiVision.ts
    importExport.ts
    rebrickable.ts
    sheetsSync.ts
    storage.ts
  types/
    lego.ts
  App.tsx
  index.css
  main.tsx
  vite-env.d.ts
.gitignore
index.html
package.json
README.md
tsconfig.json
tsconfig.tsbuildinfo
vite.config.ts
````

# Files

## File: .github/workflows/deploy.yml
````yaml
name: Deploy ROG Bricks PWA to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Typecheck & Build
        run: npm run typecheck && npm run build

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
````

## File: Docs/visual_ux_design_system.md
````markdown
# UI/UX Design Specification: ROG Bricks (Official LEGO Manual Aesthetic)

## 1. Design Philosophy & Visual Direction
The interface should feel like an interactive, digital extension of an official **LEGO Building Instruction Manual** and the **LEGO Builder App**. 

When sorting hundreds of small plastic bricks on a table, visual clarity is paramount. Physical LEGO parts come in vibrant, saturated colors—therefore, the application canvas must remain **clean, neutral, and light** so the user's eye can accurately distinguish subtle color differences (e.g., *Dark Bluish Gray* vs. *Black*, or *Red* vs. *Dark Red*) without UI glare or color distortion.

### Core Visual Principles
* **High-Contrast Neutral Canvas:** Soft warm-gray backgrounds (matching modern LEGO instruction pages) paired with crisp white part cards.
* **Tactile "Brick-Like" Components:** Rounded corners, subtle physical drop-shadows, and tactile press states that mimic snapping bricks together.
* **Zero-Clutter Tablet Ergonomics:** Oversized touch targets (`min 48px–64px`), bold tabular numbers (`2x`, `4x`), and clear visual hierarchy designed for quick glances while hands are busy sorting pieces.

---

## 2. Color Palette

The color system borrows directly from classic LEGO brand packaging and official instruction manual callout boxes:

| Token Name | Hex Code | Usage & Meaning |
| :--- | :--- | :--- |
| **Canvas Base** | `#F2F3F5` | Main app background (matches the light neutral gray of modern LEGO manual pages). |
| **Card Surface** | `#FFFFFF` | Individual part cards, modals, and navigation bars—provides pure white behind part renders for accurate color matching. |
| **LEGO Brand Yellow** | `#FFCF00` | Top app header accent, active filter pills, and primary focus highlights. |
| **Instruction Blue** | `#006CB7` | Primary action buttons ("Add Set", "Sync Now", "Export Missing"), active progress bars, and interactive counters. |
| **Brick Red** | `#D01012` | Missing parts badges, deficit counters, and destructive/reset actions. |
| **Baseplate Green** | `#00852B` | Completed part checkmarks, `100%` set completion bars, and "Synced to Cloud" status badges. |
| **Stud Dark (Text)** | `#1A1A1A` | Primary headings, bold quantity multipliers (`2x`), and part IDs. |
| **Muted Gray (Subtext)** | `#6B7280` | Secondary labels, color names, and dimmed text on completed cards. |
| **Card Border** | `#E2E5E9` | Crisp `1.5px` borders separating part cards on the grid. |

---

## 3. Typography

LEGO manuals rely on clean, geometric sans-serif typography with heavy weights for part quantities so builders never misread a count.

* **Primary Font Family:** `'Plus Jakarta Sans'`, `'Inter'`, or system geometric sans-serif (`-apple-system, BlinkMacSystemFont, sans-serif`).
* **Monospace Font (Part & Set IDs):** `'JetBrains Mono'` or `'Roboto Mono'` for crisp readability of 6-digit element IDs (e.g., `6156991`, `370526`).
* **Typographic Scale (Tablet-Optimized):**
  * **App Title / Set Name:** `22px` – `24px`, Bold (`700`), Tight tracking.
  * **Quantity Multiplier (`2x`, `10x`):** `20px`, ExtraBold (`800`), tabular numerals (`font-variant-numeric: tabular-nums`).
  * **Part Element ID:** `13px`, Medium (`500`), Monospace, Muted Gray (`#6B7280`).
  * **Color Name Badge:** `12px`, SemiBold (`600`), Uppercase or Title Case.

---

## 4. Layout & Wireframe Blueprint (Tablet Landscape & Portrait)

### A. Top Navigation & Progress Header
Sticky top bar (`height: 72px`) featuring a signature **LEGO Yellow (`#FFCF00`)** top accent stripe (`4px`).
* **Left:** Back button (returns to Set Dashboard) + Set Thumbnail + Set Number & Name (e.g., `77242 • Ferrari SF-24 F1 Race Car`).
* **Center:** **Master Set Progress Bar** — A thick, pill-shaped progress track (`height: 16px`) in Instruction Blue (`#006CB7`) showing exact piece count (`142 / 258 pieces • 55%`).
* **Right:** Cloud Sync pill (`Synced ✓` in Baseplate Green) + **"Missing Parts (18)"** button in Brick Red outline + Settings gear icon.

### B. Filter & Color-Sort Control Strip
Directly below the header (`height: 56px`), sticky for quick access while sorting:
* **Status Segmented Control (Left):**
  * `[ All (112) ]` | `[ Missing (18) ]` | `[ Found (94) ]`
* **Color Filter Pills (Center/Right - Horizontally Scrollable):**
  * Interactive circular "LEGO Stud" swatches representing only the colors present in the active set (e.g., `All Colors`, `Black (42)`, `Red (31)`, `Dark Bluish Gray (19)`). Tapping `Red` immediately isolates only red bricks to match the pile on the table.

### C. The Parts Checklist Grid (Main Workspace)
Responsive CSS Grid:
* **Tablet Landscape (1024px+):** `5 to 6 columns` (`gap: 16px`)
* **Tablet Portrait (768px):** `3 to 4 columns` (`gap: 14px`)

---

## 5. Anatomy of a LEGO Part Card

Each part card is modeled directly after the callout boxes found in official LEGO instruction booklets:

```text
┌───────────────────────────────────────┐
│  [●] Black                    [ 2x ]  │  <-- Top Row: Color Swatch + Bold Qty
│                                       │
│             ┌───────────┐             │
│             │           │             │
│             │  [PART]   │             │  <-- Center: High-Res Part Render
│             │  [IMAGE]  │             │      on Pure White (#FFFFFF)
│             │           │             │
│             └───────────┘             │
│                                       │
│  4160869 • Wedge Plate 6x2 Left       │  <-- Part ID & Short Name
│                                       │
│  ┌─────────────────────────────────┐  │
│  │   [ - ]      1 / 2      [ + ]   │  │  <-- Bottom: Tactile Stepper / Check
│  └─────────────────────────────────┘  │
└───────────────────────────────────────┘
```

### Interactive Card States
1. **Unstarted (`0 / 2`):**
   * Crisp `#FFFFFF` background, `#E2E5E9` border, full-opacity part render.
   * Tapping the card body increments the counter (`0/2` $\rightarrow$ `1/2`).
2. **In-Progress / Partial (`1 / 2`):**
   * Highlighted with a `2px` **Instruction Blue (`#006CB7`)** border and a subtle light-blue tint (`#F0F7FF`) on the bottom stepper bar so partially found stacks stand out immediately.
3. **Completed (`2 / 2`):**
   * Card background shifts to `#F8FAFC`, opacity drops to `55%`, and a crisp **Baseplate Green (`#00852B`)** checkmark badge appears in the top-right corner.
   * *Optional UX Toggle:* Completed cards automatically sink to the bottom of the grid so unfound pieces always remain at the top of the screen.

---

## 6. Signature Visual Touches ("LEGO DNA")

To make the app feel unmistakably tailored for LEGO builders without cluttering the screen:
* **Subtle Stud Texture:** Use a very faint, low-opacity radial-gradient dot pattern (`opacity: 0.03`) on the empty dashboard background to evoke a classic LEGO baseplate.
* **Stud-Shaped Color Swatches:** Render color filter icons as small circles with an inner ring highlight, mimicking the top view of a round `1x1` LEGO stud.
* **Tactile Button Physics:** Primary buttons use a `3px` darker bottom border (`border-bottom: 3px solid #004E85` on Instruction Blue buttons) that compresses (`translateY(2px)`) when tapped, giving a satisfying physical "brick click" feel on a touchscreen.
* **Celebration State:** Reaching `100%` pieces found triggers a clean banner in LEGO Yellow & Baseplate Green: *"All Parts Accounted For! Ready to Build."*
````

## File: public/apple-touch-icon.svg
````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" fill="none">
  <rect width="180" height="180" rx="38" fill="#0f172a"/>
  <rect x="38" y="68" width="104" height="68" rx="11" fill="#f59e0b"/>
  <rect x="54" y="45" width="28" height="23" rx="6" fill="#fbbf24"/>
  <rect x="98" y="45" width="28" height="23" rx="6" fill="#fbbf24"/>
  <path d="M69 102l14 14 28-28" stroke="#0f172a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
````

## File: public/favicon.svg
````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#0f172a"/>
  <rect x="14" y="24" width="36" height="24" rx="4" fill="#f59e0b"/>
  <rect x="20" y="16" width="10" height="8" rx="2" fill="#fbbf24"/>
  <rect x="34" y="16" width="10" height="8" rx="2" fill="#fbbf24"/>
  <path d="M25 36l5 5 10-10" stroke="#0f172a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
````

## File: public/pwa-192x192.svg
````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" fill="none">
  <rect width="192" height="192" rx="40" fill="#0f172a"/>
  <rect x="40" y="72" width="112" height="72" rx="12" fill="#f59e0b"/>
  <rect x="58" y="48" width="30" height="24" rx="6" fill="#fbbf24"/>
  <rect x="104" y="48" width="30" height="24" rx="6" fill="#fbbf24"/>
  <path d="M74 108l15 15 30-30" stroke="#0f172a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
````

## File: public/pwa-512x512.svg
````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <rect width="512" height="512" rx="108" fill="#0f172a"/>
  <rect x="106" y="192" width="300" height="192" rx="32" fill="#f59e0b"/>
  <rect x="154" y="128" width="80" height="64" rx="16" fill="#fbbf24"/>
  <rect x="278" y="128" width="80" height="64" rx="16" fill="#fbbf24"/>
  <path d="M198 288l40 40 80-80" stroke="#0f172a" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
````

## File: src/components/ScanPartsModal.tsx
````typescript
import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Minus,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { LegoPart } from '../types/lego';
import {
  recognizeLegoPartsInImage,
  resizeImageForVision,
  type RecognizedPartProposal,
} from '../services/geminiVision';
import { ModalDialog } from './ModalDialog';

interface ScanPartsModalProps {
  open: boolean;
  onClose: () => void;
  setNum: string;
  parts: LegoPart[];
  geminiApiKey: string;
  onOpenSettings: () => void;
  onConfirmMatches: (updates: Array<{ partId: string; addQty: number }>) => void;
}

export function ScanPartsModal({
  open,
  onClose,
  setNum,
  parts,
  geminiApiKey,
  onOpenSettings,
  onConfirmMatches,
}: ScanPartsModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>('');
  const [proposals, setProposals] = useState<RecognizedPartProposal[]>([]);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const remainingParts = useMemo(
    () => parts.filter((p) => p.qtyFound < p.qtyRequired),
    [parts],
  );

  const resetState = () => {
    setPreviewUrl(null);
    setAnalyzing(false);
    setError(null);
    setNotes('');
    setProposals([]);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProposals([]);
    setNotes('');
    setAnalyzing(true);

    try {
      const resized = await resizeImageForVision(file);
      setPreviewUrl(resized.previewUrl);

      const result = await recognizeLegoPartsInImage(
        geminiApiKey,
        resized.base64,
        resized.mimeType,
        remainingParts,
      );
      setNotes(result.notes);
      setProposals(result.proposals);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze image.');
    } finally {
      setAnalyzing(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const updateProposal = (proposalId: string, updater: (p: RecognizedPartProposal) => RecognizedPartProposal) => {
    setProposals((prev) => prev.map((p) => (p.proposalId === proposalId ? updater(p) : p)));
  };

  const handleSwapPart = (proposalId: string, newPartId: string) => {
    const nextPart = remainingParts.find((p) => p.id === newPartId);
    if (!nextPart) return;
    const maxAdd = Math.max(1, nextPart.qtyRequired - nextPart.qtyFound);
    updateProposal(proposalId, (p) => ({
      ...p,
      matchedPart: nextPart,
      count: Math.min(p.count, maxAdd),
      selected: true,
    }));
  };

  const handleAddManualRow = () => {
    const firstUnused =
      remainingParts.find((rp) => !proposals.some((pr) => pr.matchedPart.id === rp.id)) ??
      remainingParts[0];
    if (!firstUnused) return;
    setProposals((prev) => [
      ...prev,
      {
        proposalId: `manual__${Date.now()}`,
        matchedPart: firstUnused,
        count: 1,
        confidence: 'high',
        reason: 'Manually added',
        selected: true,
      },
    ]);
  };

  const selectedCount = proposals
    .filter((p) => p.selected)
    .reduce((sum, p) => sum + p.count, 0);

  const handleConfirm = () => {
    const updates = proposals
      .filter((p) => p.selected && p.count > 0)
      .map((p) => ({
        partId: p.matchedPart.id,
        addQty: p.count,
      }));
    if (updates.length > 0) {
      onConfirmMatches(updates);
    }
    handleClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      title="AI Photo Scan"
      subtitle={`Set ${setNum} — Match bricks against ${remainingParts.length} remaining part lots`}
    >
      <div className="space-y-4">
        {!geminiApiKey.trim() ? (
          <div className="rounded-xl border border-lego-yellow-dark/40 bg-lego-yellow/20 p-4 text-sm text-stud-dark">
            <p className="font-bold">Gemini API Key Required</p>
            <p className="mt-1 text-muted-gray">
              Add your free Gemini API key in Settings to enable camera recognition against this
              set&apos;s parts list.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onOpenSettings();
              }}
              className="btn-brick-blue mt-3 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Open Settings
            </button>
          </div>
        ) : (
          <>
            {/* Hidden file inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => void handleFileSelected(e.target.files?.[0])}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => void handleFileSelected(e.target.files?.[0])}
            />

            {/* Capture Controls */}
            <div className="rounded-xl border border-card-border bg-canvas p-3.5">
              <p className="text-xs font-medium text-muted-gray">
                <strong>Tip for best accuracy:</strong> Place parts on a plain white sheet of paper,
                spaced slightly apart, in even lighting.
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={analyzing || remainingParts.length === 0}
                  onClick={() => cameraInputRef.current?.click()}
                  className="btn-brick-blue touch-target inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Take Photo</span>
                </button>
                <button
                  type="button"
                  disabled={analyzing || remainingParts.length === 0}
                  onClick={() => galleryInputRef.current?.click()}
                  className="touch-target inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-bold text-stud-dark hover:bg-slate-100 disabled:opacity-50"
                >
                  <ImagePlus className="h-4 w-4 text-lego-blue" aria-hidden="true" />
                  <span>Choose Image</span>
                </button>
              </div>
            </div>

            {/* Photo Preview */}
            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-card-border bg-surface">
                <img
                  src={previewUrl}
                  alt="Scanned LEGO parts"
                  className="max-h-56 w-full object-contain bg-slate-950/5"
                />
              </div>
            )}

            {/* Loading State */}
            {analyzing && (
              <div className="flex items-center justify-center gap-2.5 rounded-xl border border-lego-blue/25 bg-lego-blue-tint p-4 text-sm font-bold text-lego-blue">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Matching pieces against set {setNum}...</span>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-brick-red/30 bg-brick-red/10 p-3.5 text-sm font-medium text-brick-red"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* AI Notes */}
            {notes && !analyzing && (
              <p className="rounded-xl border border-card-border bg-canvas px-3.5 py-2.5 text-xs text-muted-gray">
                <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-lego-blue" aria-hidden="true" />
                {notes}
              </p>
            )}

            {/* Proposed Matches for Human Confirmation */}
            {!analyzing && previewUrl && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stud-dark">
                    Review &amp; Confirm Matches ({proposals.length})
                  </h3>
                  {remainingParts.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAddManualRow}
                      className="text-xs font-bold text-lego-blue hover:underline"
                    >
                      + Add Missed Part
                    </button>
                  )}
                </div>

                {proposals.length === 0 && !error ? (
                  <p className="rounded-xl border border-card-border bg-surface p-4 text-center text-sm text-muted-gray">
                    No matching remaining parts detected. Try better lighting or tap &ldquo;+ Add Missed
                    Part&rdquo;.
                  </p>
                ) : (
                  <div className="max-h-[36dvh] space-y-2 overflow-y-auto pr-1">
                    {proposals.map((prop) => {
                      const part = prop.matchedPart;
                      const maxAdd = Math.max(1, part.qtyRequired - part.qtyFound);
                      const swatchHex = `#${part.colorRgb.replace(/^#/, '')}`;

                      return (
                        <div
                          key={prop.proposalId}
                          className={`rounded-xl border p-3 transition ${
                            prop.selected
                              ? 'border-lego-blue bg-lego-blue-tint/40'
                              : 'border-card-border bg-surface opacity-70'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={prop.selected}
                              onChange={(e) =>
                                updateProposal(prop.proposalId, (p) => ({
                                  ...p,
                                  selected: e.target.checked,
                                }))
                              }
                              aria-label={`Confirm ${part.colorName} ${part.name}`}
                              className="mt-1 h-5 w-5 shrink-0 rounded accent-lego-blue"
                            />

                            {part.imageUrl && (
                              <img
                                src={part.imageUrl}
                                alt={part.name}
                                className="h-12 w-12 shrink-0 rounded-lg border border-card-border bg-surface object-contain p-1"
                              />
                            )}

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="lego-stud h-3.5 w-3.5 shrink-0"
                                    style={{ backgroundColor: swatchHex }}
                                    aria-hidden="true"
                                  />
                                  <span className="font-mono text-xs font-bold text-stud-dark">
                                    {part.partNum}
                                  </span>
                                  <span className="text-xs font-semibold text-muted-gray">
                                    {part.colorName}
                                  </span>
                                </div>

                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                                    prop.confidence === 'high'
                                      ? 'bg-baseplate-green/15 text-baseplate-green'
                                      : prop.confidence === 'medium'
                                        ? 'bg-lego-yellow/40 text-stud-dark'
                                        : 'bg-brick-red/15 text-brick-red'
                                  }`}
                                >
                                  {prop.confidence}
                                </span>
                              </div>

                              {/* Swap selector */}
                              <select
                                aria-label="Change matched part"
                                value={part.id}
                                onChange={(e) => handleSwapPart(prop.proposalId, e.target.value)}
                                className="h-9 w-full rounded-lg border border-card-border bg-surface px-2 text-xs font-semibold text-stud-dark"
                              >
                                {remainingParts.map((rp) => (
                                  <option key={rp.id} value={rp.id}>
                                    {rp.partNum} • {rp.colorName} — {rp.name} (Need{' '}
                                    {rp.qtyRequired - rp.qtyFound})
                                  </option>
                                ))}
                              </select>

                              {prop.reason && (
                                <p className="text-[11px] text-muted-gray">{prop.reason}</p>
                              )}

                              {/* Count Stepper */}
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-xs font-semibold text-muted-gray">
                                  Need {maxAdd} more
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateProposal(prop.proposalId, (p) => ({
                                        ...p,
                                        count: Math.max(1, p.count - 1),
                                      }))
                                    }
                                    aria-label="Decrease detected count"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-surface text-stud-dark hover:bg-canvas"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-8 text-center text-sm font-extrabold tabular-nums text-stud-dark">
                                    {prop.count}x
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateProposal(prop.proposalId, (p) => ({
                                        ...p,
                                        count: Math.min(maxAdd, p.count + 1),
                                      }))
                                    }
                                    aria-label="Increase detected count"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-surface text-stud-dark hover:bg-canvas"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setProposals((prev) =>
                                        prev.filter((p) => p.proposalId !== prop.proposalId),
                                      )
                                    }
                                    aria-label="Remove proposal"
                                    className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-muted-gray hover:bg-brick-red/10 hover:text-brick-red"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex justify-end gap-2 border-t border-card-border pt-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="touch-target h-11 rounded-xl border border-card-border px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={selectedCount === 0}
                    onClick={handleConfirm}
                    className="btn-brick-blue touch-target inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Confirm &amp; Check Off ({selectedCount})</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ModalDialog>
  );
}
````

## File: .gitignore
````
node_modules
dist
dist-ssr
*.local
.DS_Store
````

## File: README.md
````markdown
# LEGO Parts List (PWA)

A fast, tablet-first, offline-capable Progressive Web App (PWA) for checking off physical LEGO parts against a set's official inventory and exporting missing pieces to order online.

## Features
- **Set Dashboard:** Add sets by Rebrickable set number (auto-appends `-1` if omitted), import custom JSON/CSV part lists, or load a built-in demo set.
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
````

## File: tsconfig.json
````json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
````

## File: Docs/Roadmap.md
````markdown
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
````

## File: src/components/ExportMissingModal.tsx
````typescript
import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileSpreadsheet } from 'lucide-react';
import type { LegoPart, LegoSet } from '../types/lego';
import {
  downloadTextFile,
  exportMissingAsBrickLinkXml,
  exportMissingAsCsv,
  exportMissingAsText,
  getMissingParts,
} from '../services/importExport';
import { ModalDialog } from './ModalDialog';

interface ExportMissingModalProps {
  open: boolean;
  onClose: () => void;
  set: LegoSet | null;
  parts: LegoPart[];
}

export function ExportMissingModal({ open, onClose, set, parts }: ExportMissingModalProps) {
  const [copiedType, setCopiedType] = useState<'text' | 'xml' | null>(null);

  const missing = useMemo(() => getMissingParts(parts), [parts]);
  const totalMissingPieces = useMemo(
    () => missing.reduce((sum, p) => sum + p.missingCount, 0),
    [missing],
  );

  if (!set) return null;

  const handleCopy = async (type: 'text' | 'xml') => {
    const content =
      type === 'text' ? exportMissingAsText(set, parts) : exportMissingAsBrickLinkXml(parts);
    await navigator.clipboard.writeText(content);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Export Missing Parts"
      subtitle={`${set.setNum} — ${missing.length} unique lots (${totalMissingPieces} pieces missing)`}
    >
      {missing.length === 0 ? (
        <div className="rounded-xl border border-baseplate-green/30 bg-baseplate-green/10 p-6 text-center">
          <p className="text-base font-bold text-baseplate-green">All parts accounted for!</p>
          <p className="mt-1 text-sm text-muted-gray">
            Zero missing pieces remain for {set.name}.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopy('text')}
              className="btn-brick-blue touch-target inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold"
            >
              {copiedType === 'text' ? (
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedType === 'text' ? 'Copied List!' : 'Copy Text List'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${set.setNum}-missing.csv`,
                  exportMissingAsCsv(set, parts),
                  'text/csv;charset=utf-8',
                )
              }
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Download CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopy('xml')}
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              {copiedType === 'xml' ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <FileCode2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
              <span>{copiedType === 'xml' ? 'Copied XML!' : 'Copy BrickLink XML'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${set.setNum}-bricklink-wanted.xml`,
                  exportMissingAsBrickLinkXml(parts),
                  'application/xml;charset=utf-8',
                )
              }
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download XML</span>
            </button>
          </div>

          {/* Missing Parts Table */}
          <div className="max-h-[48dvh] overflow-auto rounded-xl border border-card-border">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Missing parts for {set.setNum}</caption>
              <thead className="sticky top-0 bg-canvas text-xs font-bold uppercase tracking-wider text-muted-gray">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5">
                    Part ID
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Color
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Name
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right">
                    Missing
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border bg-surface">
                {missing.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-stud-dark">
                      {item.partNum}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-card-border"
                          style={{ backgroundColor: `#${item.colorRgb.replace(/^#/, '')}` }}
                          aria-hidden="true"
                        />
                        <span>{item.colorName}</span>
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-gray">{item.name}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-bold text-rose-700">
                      {item.missingCount}x
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
````

## File: src/components/ModalDialog.tsx
````typescript
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function ModalDialog({ open, onClose, title, subtitle, children }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);

  const startClosing = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      if (dialog.open) dialog.close();
      closingRef.current = false;
      setClosing(false);
    }, 200);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      closingRef.current = false;
      setClosing(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      startClosing();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Fallback for browsers without native <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        startClosing();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-closing={closing ? 'true' : 'false'}
      onCancel={(e) => {
        e.preventDefault();
        startClosing();
      }}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        setClosing(false);
        onClose();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-full rounded-2xl border border-card-border bg-surface text-stud-dark shadow-2xl"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-card-border px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="text-lg font-bold text-stud-dark sm:text-xl">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted-gray">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={startClosing}
            aria-label="Close dialog"
            className="touch-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-card-border bg-canvas text-muted-gray transition hover:bg-surface hover:text-stud-dark active:scale-95"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
      </div>
    </dialog>
  );
}
````

## File: src/components/PartZoomModal.tsx
````typescript
import { ExternalLink } from 'lucide-react';
import type { LegoPart } from '../types/lego';
import { ModalDialog } from './ModalDialog';

interface PartZoomModalProps {
  part: LegoPart | null;
  onClose: () => void;
}

export function PartZoomModal({ part, onClose }: PartZoomModalProps) {
  if (!part) return null;

  const swatchHex = `#${part.colorRgb.replace(/^#/, '')}`;

  return (
    <ModalDialog
      open={Boolean(part)}
      onClose={onClose}
      title={`${part.partNum} — ${part.colorName}`}
      subtitle={part.name}
    >
      <div className="space-y-4">
        <div className="flex aspect-square max-h-[48dvh] w-full items-center justify-center rounded-2xl border border-white/10 bg-white p-6">
          {part.imageUrl ? (
            <img
              src={part.imageUrl}
              alt={`${part.colorName} ${part.name}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-gray">
              <div className="lego-stud h-16 w-16" style={{ backgroundColor: swatchHex }} />
              <span className="text-sm font-medium">No part render available</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-card-border bg-canvas px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="lego-stud h-5 w-5 shrink-0"
              style={{ backgroundColor: swatchHex }}
              aria-hidden="true"
            />
            <span className="text-sm font-bold text-stud-dark">{part.colorName}</span>
            <span className="font-mono text-xs text-muted-gray">#{part.partNum}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold tabular-nums text-stud-dark">
              {part.qtyFound} / {part.qtyRequired} found
            </span>
            {part.partUrl && (
              <a
                href={part.partUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-lego-blue hover:underline"
              >
                <span>Rebrickable</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
````

## File: src/services/importExport.ts
````typescript
import type { LegoPart, LegoSet, PartStatus } from '../types/lego';
import { normalizeSetNumber } from './rebrickable';

export function getPartStatus(part: Pick<LegoPart, 'qtyFound' | 'qtyRequired'>): PartStatus {
  if (part.qtyFound <= 0) return 'missing';
  if (part.qtyFound >= part.qtyRequired) return 'found';
  return 'partial';
}

export function getMissingParts(parts: LegoPart[]): Array<LegoPart & { missingCount: number }> {
  return parts
    .filter((p) => p.qtyFound < p.qtyRequired)
    .map((p) => ({
      ...p,
      missingCount: p.qtyRequired - p.qtyFound,
    }));
}

export function exportMissingAsCsv(set: LegoSet, parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  const header = ['Set_ID', 'Part_Num', 'Part_Name', 'Color', 'Qty_Required', 'Qty_Found', 'Missing_Count'];
  const rows = missing.map((p) => [
    set.setNum,
    p.partNum,
    `"${p.name.replace(/"/g, '""')}"`,
    `"${p.colorName.replace(/"/g, '""')}"`,
    String(p.qtyRequired),
    String(p.qtyFound),
    String(p.missingCount),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function exportMissingAsText(set: LegoSet, parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  if (missing.length === 0) {
    return `${set.setNum} (${set.name}): All parts found!`;
  }
  const lines = missing.map(
    (p) => `${p.missingCount}x\t${p.partNum}\t${p.colorName}\t${p.name}`,
  );
  return [`Missing parts for ${set.setNum} — ${set.name}`, 'Qty\tPart ID\tColor\tName', ...lines].join('\n');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates BrickLink Wanted List XML for easy upload to BrickLink.
 */
export function exportMissingAsBrickLinkXml(parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  const items = missing
    .map(
      (p) => {
        const brickLinkPartId = p.brickLinkPartId || p.partNum;
        const colorTag =
          p.brickLinkColorId && p.brickLinkColorId.trim()
            ? `\n    <COLOR>${escapeXml(p.brickLinkColorId.trim())}</COLOR>`
            : '';
        return `  <ITEM>
    <ITEMTYPE>P</ITEMTYPE>
    <ITEMID>${escapeXml(brickLinkPartId)}</ITEMID>${colorTag}
    <MINQTY>${p.missingCount}</MINQTY>
    <REMARKS>${escapeXml(p.colorName)}</REMARKS>
  </ITEM>`;
      },
    )
    .join('\n');

  return `<INVENTORY>\n${items}\n</INVENTORY>`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Parses a custom JSON or CSV parts list uploaded by the user.
 * Supports:
 * - JSON: array of parts or `{ setNum, name, parts: [...] }`
 * - CSV: columns like `part_num`/`partId`, `color`/`colorName`, `quantity`/`qty`, `name`, `image_url`
 */
export function parseCustomPartsFile(
  fileName: string,
  rawText: string,
  fallbackSetName?: string,
): { set: LegoSet; parts: LegoPart[] } {
  const now = new Date().toISOString();
  const baseName = fileName.replace(/\.(json|csv|txt)$/i, '') || 'CUSTOM-SET';
  const trimmed = rawText.trim();

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as
      | Array<Record<string, unknown>>
      | { setNum?: string; set_num?: string; name?: string; parts?: Array<Record<string, unknown>> };

    const rawList = Array.isArray(parsed) ? parsed : parsed.parts ?? [];
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error('JSON file does not contain a non-empty parts array.');
    }

    const setNum = normalizeSetNumber(
      (!Array.isArray(parsed) && (parsed.setNum || parsed.set_num)) || fallbackSetName || baseName,
    );
    const setName = (!Array.isArray(parsed) && parsed.name) || `Custom Set (${setNum})`;
    const parts = rawList.map((row, idx) => normalizeCustomRow(row, setNum, idx, now));

    return {
      set: {
        setNum,
        name: setName,
        numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
        imageUrl: null,
        source: 'custom',
        createdAt: now,
        updatedAt: now,
      },
      parts,
    };
  }

  // CSV parsing (supports quoted fields)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one part row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const setNum = normalizeSetNumber(fallbackSetName || baseName);

  const parts: LegoPart[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = (cols[idx] ?? '').trim();
    });
    parts.push(normalizeCustomRow(record, setNum, i - 1, now));
  }

  return {
    set: {
      setNum,
      name: `Custom Import (${setNum})`,
      numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
      imageUrl: null,
      source: 'custom',
      createdAt: now,
      updatedAt: now,
    },
    parts,
  };
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function normalizeCustomRow(
  row: Record<string, unknown>,
  setId: string,
  index: number,
  now: string,
): LegoPart {
  const partNum = String(
    row.partNum ?? row.part_num ?? row.part_id ?? row.part ?? row.id ?? `PART-${index + 1}`,
  ).trim();
  const name = String(row.name ?? row.part_name ?? row.description ?? partNum).trim();
  const colorName = String(row.colorName ?? row.color_name ?? row.color ?? 'Unknown').trim();
  const colorIdRaw = Number(row.colorId ?? row.color_id ?? index + 1000);
  const colorId = Number.isFinite(colorIdRaw) ? colorIdRaw : index + 1000;
  const colorRgb = String(row.colorRgb ?? row.color_rgb ?? row.rgb ?? '94A3B8')
    .replace('#', '')
    .trim();
  const qtyReqRaw = Number(
    row.qtyRequired ?? row.qty_required ?? row.quantity ?? row.qty ?? 1,
  );
  const qtyRequired = Number.isFinite(qtyReqRaw) && qtyReqRaw > 0 ? qtyReqRaw : 1;
  const qtyFoundRaw = Number(row.qtyFound ?? row.qty_found ?? 0);
  const qtyFound = Number.isFinite(qtyFoundRaw)
    ? Math.max(0, Math.min(qtyRequired, qtyFoundRaw))
    : 0;
  const imageUrl = row.imageUrl ?? row.image_url ?? row.part_img_url ?? null;

  return {
    id: `${partNum}__${colorId}__${index}`,
    setId,
    partNum,
    name,
    colorId,
    colorName,
    colorRgb: colorRgb || '94A3B8',
    qtyRequired,
    qtyFound,
    imageUrl: typeof imageUrl === 'string' && imageUrl.length > 0 ? imageUrl : null,
    updatedAt: now,
  };
}
````

## File: src/services/rebrickable.ts
````typescript
import type { LegoPart, LegoSet } from '../types/lego';

const API_BASE = 'https://rebrickable.com/api/v3/lego';

interface RebrickableSetResponse {
  set_num: string;
  name: string;
  year: number;
  num_parts: number;
  set_img_url: string | null;
}

interface RebrickablePartItem {
  id: number;
  inv_part_id: number;
  part: {
    part_num: string;
    name: string;
    part_url: string;
    part_img_url: string | null;
    external_ids?: {
      BrickLink?: string[];
    };
  };
  color: {
    id: number;
    name: string;
    rgb: string;
    external_ids?: {
      BrickLink?: string[];
    };
  };
  quantity: number;
  is_spare: boolean;
}

interface RebrickablePartsResponse {
  count: number;
  next: string | null;
  results: RebrickablePartItem[];
}

/**
 * Normalizes a LEGO set number: trims whitespace and appends `-1` if no variant suffix is present.
 * Example: "77242" -> "77242-1", "77242-1" -> "77242-1".
 */
export function normalizeSetNumber(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return '';
  return cleaned.includes('-') ? cleaned : `${cleaned}-1`;
}

async function rebrickableFetch<T>(url: string, apiKey: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Authorization: `key ${apiKey.trim()}`,
      Accept: 'application/json',
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('Invalid or missing Rebrickable API key. Check your key in Settings.');
  }
  if (response.status === 404) {
    throw new Error('Set not found on Rebrickable. Verify the set number (e.g., 77242-1).');
  }
  if (response.status === 429) {
    throw new Error('Rebrickable rate limit reached. Please wait a moment and try again.');
  }
  if (!response.ok) {
    throw new Error(`Rebrickable API error (${response.status}).`);
  }

  return (await response.json()) as T;
}

export async function fetchSetFromRebrickable(
  rawSetNum: string,
  apiKey: string,
  includeSpareParts = false,
): Promise<{ set: LegoSet; parts: LegoPart[] }> {
  if (!apiKey.trim()) {
    throw new Error('Please add your Rebrickable API key in Settings, or import a JSON/CSV file.');
  }

  const setNum = normalizeSetNumber(rawSetNum);
  if (!setNum) {
    throw new Error('Enter a valid LEGO set number (e.g., 77242 or 77242-1).');
  }

  const setMeta = await rebrickableFetch<RebrickableSetResponse>(
    `${API_BASE}/sets/${encodeURIComponent(setNum)}/`,
    apiKey,
  );

  // Aggregate identical part+color entries across sub-inventories/pages
  const partMap = new Map<string, LegoPart>();
  const now = new Date().toISOString();

  let nextUrl: string | null = `${API_BASE}/sets/${encodeURIComponent(setNum)}/parts/?page_size=1000`;
  while (nextUrl) {
    const page: RebrickablePartsResponse = await rebrickableFetch<RebrickablePartsResponse>(
      nextUrl,
      apiKey,
    );

    for (const item of page.results) {
      if (item.is_spare && !includeSpareParts) {
        continue;
      }

      const key = `${item.part.part_num}__${item.color.id}`;
      const existing = partMap.get(key);
      if (existing) {
        existing.qtyRequired += item.quantity;
        existing.isSpare = existing.isSpare === true && item.is_spare;
      } else {
        partMap.set(key, {
          id: key,
          setId: setMeta.set_num,
          partNum: item.part.part_num,
          name: item.part.name,
          colorId: item.color.id,
          colorName: item.color.name,
          colorRgb: item.color.rgb || '94A3B8',
          qtyRequired: item.quantity,
          qtyFound: 0,
          imageUrl: item.part.part_img_url,
          partUrl: item.part.part_url,
          isSpare: item.is_spare,
          brickLinkPartId: item.part.external_ids?.BrickLink?.[0],
          brickLinkColorId: item.color.external_ids?.BrickLink?.[0],
          updatedAt: now,
        });
      }
    }

    nextUrl = page.next;
  }

  const parts = Array.from(partMap.values());
  const totalPieces = parts.reduce((sum, p) => sum + p.qtyRequired, 0);

  const set: LegoSet = {
    setNum: setMeta.set_num,
    name: setMeta.name,
    year: setMeta.year,
    numParts: totalPieces || setMeta.num_parts,
    imageUrl: setMeta.set_img_url,
    source: 'rebrickable',
    createdAt: now,
    updatedAt: now,
  };

  return { set, parts };
}

/**
 * Built-in demo set so users can immediately test the tablet checklist, filters,
 * and exports before adding a Rebrickable API key.
 */
export function createSampleSet(): { set: LegoSet; parts: LegoPart[] } {
  const now = new Date().toISOString();
  const setNum = 'DEMO-77242-1';

  const rawParts: Array<Omit<LegoPart, 'id' | 'setId' | 'updatedAt'>> = [
    {
      partNum: '3001',
      name: 'Brick 2 x 4',
      colorId: 4,
      colorName: 'Red',
      colorRgb: 'C91A09',
      qtyRequired: 4,
      qtyFound: 2,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/300121.jpg',
    },
    {
      partNum: '3020',
      name: 'Plate 2 x 4',
      colorId: 0,
      colorName: 'Black',
      colorRgb: '05131D',
      qtyRequired: 6,
      qtyFound: 6,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/302026.jpg',
    },
    {
      partNum: '3023',
      name: 'Plate 1 x 2',
      colorId: 71,
      colorName: 'Light Bluish Gray',
      colorRgb: 'A0A5A9',
      qtyRequired: 8,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4211398.jpg',
    },
    {
      partNum: '54200',
      name: 'Slope 30° 1 x 1 x 2/3 (Cheese Slope)',
      colorId: 14,
      colorName: 'Yellow',
      colorRgb: 'F2CD37',
      qtyRequired: 4,
      qtyFound: 1,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4504369.jpg',
    },
    {
      partNum: '3069b',
      name: 'Tile 1 x 2 with Groove',
      colorId: 15,
      colorName: 'White',
      colorRgb: 'FFFFFF',
      qtyRequired: 5,
      qtyFound: 5,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/306901.jpg',
    },
    {
      partNum: '2780',
      name: 'Technic Pin with Friction Ridges Lengthwise',
      colorId: 0,
      colorName: 'Black',
      colorRgb: '05131D',
      qtyRequired: 10,
      qtyFound: 4,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4121715.jpg',
    },
    {
      partNum: '6141',
      name: 'Plate Round 1 x 1 with Solid Stud',
      colorId: 36,
      colorName: 'Trans-Red',
      colorRgb: 'C91A09',
      qtyRequired: 2,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/614141.jpg',
    },
    {
      partNum: '2431',
      name: 'Tile 1 x 4',
      colorId: 72,
      colorName: 'Dark Bluish Gray',
      colorRgb: '6C6E68',
      qtyRequired: 3,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4211052.jpg',
    },
  ];

  const parts: LegoPart[] = rawParts.map((p) => ({
    ...p,
    id: `${p.partNum}__${p.colorId}`,
    setId: setNum,
    updatedAt: now,
  }));

  const set: LegoSet = {
    setNum,
    name: 'Sample Speed Champions Racer (Demo)',
    year: 2025,
    numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
    imageUrl: null,
    source: 'sample',
    createdAt: now,
    updatedAt: now,
  };

  return { set, parts };
}
````

## File: src/index.css
````css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-canvas: #F2F3F5;
  --color-surface: #FFFFFF;
  --color-lego-yellow: #FFCF00;
  --color-lego-yellow-dark: #D4AC00;
  --color-lego-blue: #006CB7;
  --color-lego-blue-dark: #004E85;
  --color-lego-blue-tint: #F0F7FF;
  --color-brick-red: #D01012;
  --color-brick-red-dark: #9E0B0D;
  --color-baseplate-green: #00852B;
  --color-baseplate-green-dark: #00611F;
  --color-stud-dark: #1A1A1A;
  --color-muted-gray: #6B7280;
  --color-card-border: #E2E5E9;

  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}

:root {
  --ease-ios-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-ios-pop: cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes iosSheetEnter {
  0% { opacity: 0; transform: translateY(32px) scale(0.93); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes iosSheetExit {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(24px) scale(0.95); }
}

@keyframes iosPageSlide {
  0% { opacity: 0; transform: translateY(16px) scale(0.985); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes iosCardStagger {
  0% { opacity: 0; transform: translateY(14px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes iosPopBadge {
  0% { transform: scale(0.3); opacity: 0; }
  65% { transform: scale(1.22); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes iosBackdropIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes iosToastUp {
  from {
    opacity: 0;
    transform: translate(-50%, 16px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

@keyframes iosToastDown {
  0% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, 18px) scale(0.96);
  }
}

.ios-view-enter {
  animation: iosPageSlide 300ms var(--ease-ios-spring) both;
}

.ios-toast-up {
  animation: iosToastUp 240ms var(--ease-ios-spring) both;
}

.ios-toast-down {
  animation: iosToastDown 200ms ease-in forwards;
}

.ios-check-pop,
.ios-pop-badge {
  animation: iosPopBadge 220ms var(--ease-ios-pop) both;
}

:root.dark {
  --color-canvas: #0F1115;
  --color-surface: #181B22;
  --color-stud-dark: #F3F4F6;
  --color-muted-gray: #9CA3AF;
  --color-card-border: #2A2F3A;
  --color-lego-blue-tint: #13263A;
  color-scheme: dark;
}

html.dark {
  color-scheme: dark;
}

@layer base {
  html {
    color-scheme: light;
    font-family: var(--font-sans);
    -webkit-tap-highlight-color: transparent;
  }

  body {
    min-block-size: 100dvh;
    overflow-x: clip;
    background-color: var(--color-canvas);
    color: var(--color-stud-dark);
  }

  :where(a:any-link, button, input, select, textarea):focus-visible {
    outline: 3px solid var(--color-lego-yellow);
    outline-offset: 2px;
  }
}

/* Subtle LEGO baseplate stud dot texture */
.bg-baseplate-studs {
  background-color: var(--color-canvas);
  background-image: radial-gradient(rgba(26, 26, 26, 0.045) 1.5px, transparent 1.5px);
  background-size: 20px 20px;
}

html.dark .bg-baseplate-studs {
  background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1.5px, transparent 1.5px);
}

/* 1x1 round LEGO stud color swatch */
.lego-stud {
  position: relative;
  display: inline-block;
  border-radius: 9999px;
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.55),
    inset 0 -1px 2px rgba(0, 0, 0, 0.22),
    0 0 0 1px rgba(26, 26, 26, 0.16);
}

.lego-stud::after {
  content: "";
  position: absolute;
  inset: 22%;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

/* Tactile brick-like button physics */
.btn-brick-blue {
  background-color: var(--color-lego-blue);
  color: #ffffff;
  border-bottom: 3px solid var(--color-lego-blue-dark);
  transition: transform 80ms ease, background-color 120ms ease;
}

.btn-brick-blue:hover:not(:disabled) {
  background-color: #0077cc;
}

.btn-brick-blue:active:not(:disabled) {
  transform: translateY(2px);
  border-bottom-width: 1px;
}

.btn-brick-yellow {
  background-color: var(--color-lego-yellow);
  color: var(--color-stud-dark);
  border-bottom: 3px solid var(--color-lego-yellow-dark);
  transition: transform 80ms ease, background-color 120ms ease;
}

.btn-brick-yellow:hover:not(:disabled) {
  background-color: #ffd833;
}

.btn-brick-yellow:active:not(:disabled) {
  transform: translateY(2px);
  border-bottom-width: 1px;
}

/* Native modal dialog styling & scroll containment per modern-web-guidance */
dialog:modal {
  overscroll-behavior: contain;
  margin: auto;
  max-inline-size: min(94dvw, 44rem);
  max-block-size: 90dvh;
  border: 0;
  padding: 0;
  background: transparent;
}

dialog::backdrop {
  background-color: rgba(26, 26, 26, 0.52);
  backdrop-filter: blur(3px);
  transition: background-color 220ms ease-out, backdrop-filter 220ms ease-out, opacity 220ms ease-out;
  overflow: hidden;
  overscroll-behavior: contain;
}

dialog[open] {
  animation: iosSheetEnter 320ms var(--ease-ios-spring) both;
}

dialog[open]::backdrop {
  animation: iosBackdropIn 220ms ease-out both;
}

dialog[data-closing="true"] {
  animation: iosSheetExit 200ms ease-in forwards;
}

dialog[data-closing="true"]::backdrop {
  opacity: 0;
  transition: opacity 200ms ease-in, backdrop-filter 200ms ease-in;
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(32px) scale(0.93);
  }

  dialog[open]::backdrop {
    opacity: 0;
  }
}

html.dark dialog::backdrop {
  background-color: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(8px);
}

/* Tablet-optimized responsive parts grid:
   Portrait (768px): 3-4 columns (gap 14px)
   Landscape (1024px+): 5-6 columns (gap 16px) */
.parts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 0.75rem;
}

@media (min-width: 768px) {
  .parts-grid {
    grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
    gap: 0.875rem;
  }
}

@media (min-width: 1024px) {
  .parts-grid {
    grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
    gap: 1rem;
  }
}

.part-card {
  display: grid;
  grid-template-rows: auto 1fr auto;
}

/* Coarse pointer (tablet/touch) ergonomic hit targets */
@media (pointer: coarse) {
  .touch-target {
    min-block-size: 48px;
    min-inline-size: 48px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
````

## File: src/main.tsx
````typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';

registerSW({ immediate: true });

if ('serviceWorker' in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
````

## File: src/vite-env.d.ts
````typescript
/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const __APP_VERSION__: string;
````

## File: index.html
````html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#FFCF00" />
    <meta name="color-scheme" content="light dark" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="apple-touch-icon" href="./apple-touch-icon.svg" />
    <title>ROG Bricks — LEGO Parts Checklist</title>
    <script>
      try {
        const settings = JSON.parse(localStorage.getItem('lego_parts_settings_v1') || '{}');
        if (settings.darkMode) document.documentElement.classList.add('dark');
      } catch {}
    </script>
  </head>
  <body class="bg-canvas text-stud-dark antialiased selection:bg-lego-yellow/40 selection:text-stud-dark">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
````

## File: scripts/google-apps-script/Code.gs
````
/**
 * ROG Bricks — Google Apps Script REST API for LEGO_Inventory_DB
 *
 * Sheet Tabs (created automatically on first sync):
 *   1. Sets:      Set_Num | Set_Name | Set_Img_URL | Total_Parts | Found_Parts | Status | Last_Updated
 *   2. Inventory: Record_ID | Set_Num | Part_Num | Part_Name | Color_Name | Color_Hex | Part_Img_URL | Qty_Required | Qty_Found | Is_Complete | BrickLink_Part_ID | BrickLink_Color_ID
 *
 * Deployment:
 *   Extensions -> Apps Script -> Paste this file -> Deploy -> New deployment -> Web app
 *   Execute as: Me | Who has access: Anyone
 */

const SETS_SHEET = 'Sets';
const INVENTORY_SHEET = 'Inventory';

const SETS_HEADERS = [
  'Set_Num',
  'Set_Name',
  'Set_Img_URL',
  'Total_Parts',
  'Found_Parts',
  'Status',
  'Last_Updated',
];

const INVENTORY_HEADERS = [
  'Record_ID',
  'Set_Num',
  'Part_Num',
  'Part_Name',
  'Color_Name',
  'Color_Hex',
  'Part_Img_URL',
  'Qty_Required',
  'Qty_Found',
  'Is_Complete',
  'BrickLink_Part_ID',
  'BrickLink_Color_ID',
];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() >= 1) {
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    const existingHeaderCount = headerRange.getValues()[0].filter((value) => String(value).trim()).length;
    if (existingHeaderCount < headers.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * GET ?setId=77242-1  -> returns { ok: true, sets: [...], inventory: [...] }
 * GET (no params)     -> returns all sets and all inventory rows
 */
function doGet(e) {
  try {
    const setId = (e && e.parameter && e.parameter.setId) || '';
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const setsSheet = ss.getSheetByName(SETS_SHEET);
    const invSheet = ss.getSheetByName(INVENTORY_SHEET);

    const sets = [];
    if (setsSheet && setsSheet.getLastRow() > 1) {
      const values = setsSheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        if (!setId || String(row[0]) === String(setId)) {
          sets.push({
            Set_Num: String(row[0]),
            Set_Name: String(row[1]),
            Set_Img_URL: String(row[2] || ''),
            Total_Parts: Number(row[3] || 0),
            Found_Parts: Number(row[4] || 0),
            Status: String(row[5] || 'in_progress'),
            Last_Updated: String(row[6] || ''),
          });
        }
      }
    }

    const inventory = [];
    if (invSheet && invSheet.getLastRow() > 1) {
      const values = invSheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        if (!setId || String(row[1]) === String(setId)) {
          inventory.push({
            Record_ID: String(row[0]),
            Set_Num: String(row[1]),
            Part_Num: String(row[2]),
            Part_Name: String(row[3]),
            Color_Name: String(row[4]),
            Color_Hex: String(row[5] || '94A3B8'),
            Part_Img_URL: String(row[6] || ''),
            Qty_Required: Number(row[7] || 0),
            Qty_Found: Number(row[8] || 0),
            Is_Complete: row[9] === true || String(row[9]).toUpperCase() === 'TRUE',
            BrickLink_Part_ID: String(row[10] || ''),
            BrickLink_Color_ID: String(row[11] || ''),
          });
        }
      }
    }

    return jsonResponse_({ ok: true, sets: sets, inventory: inventory });
  } catch (err) {
    return jsonResponse_({ ok: false, message: String(err) });
  }
}

/**
 * POST body (text/plain JSON):
 * {
 *   action: 'syncSet',
 *   set: { Set_Num, Set_Name, Set_Img_URL, Total_Parts, Found_Parts, Status, Last_Updated },
 *   inventory: [{ Record_ID, Set_Num, Part_Num, Part_Name, Color_Name, Color_Hex, Part_Img_URL, Qty_Required, Qty_Found, Is_Complete }]
 * }
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const setsSheet = getOrCreateSheet_(SETS_SHEET, SETS_HEADERS);
    const invSheet = getOrCreateSheet_(INVENTORY_SHEET, INVENTORY_HEADERS);

    if (payload.action === 'deleteSet' && payload.setNum) {
      const target = String(payload.setNum);
      const sRows = setsSheet.getDataRange().getValues();
      for (let i = sRows.length - 1; i >= 1; i--) {
        if (String(sRows[i][0]) === target) {
          setsSheet.deleteRow(i + 1);
        }
      }
      const iRows = invSheet.getDataRange().getValues();
      for (let i = iRows.length - 1; i >= 1; i--) {
        if (String(iRows[i][1]) === target) {
          invSheet.deleteRow(i + 1);
        }
      }
      return jsonResponse_({ ok: true, message: 'Deleted ' + target + ' from Google Sheets.' });
    }

    // 1. Upsert Set row
    if (payload.set && payload.set.Set_Num) {
      const s = payload.set;
      const setRow = [
        s.Set_Num,
        s.Set_Name,
        s.Set_Img_URL || '',
        Number(s.Total_Parts || 0),
        Number(s.Found_Parts || 0),
        s.Status || 'in_progress',
        s.Last_Updated || new Date().toISOString(),
      ];

      const existingSets = setsSheet.getDataRange().getValues();
      let foundRowIdx = -1;
      for (let i = 1; i < existingSets.length; i++) {
        if (String(existingSets[i][0]) === String(s.Set_Num)) {
          foundRowIdx = i + 1;
          break;
        }
      }
      if (foundRowIdx > 0) {
        setsSheet.getRange(foundRowIdx, 1, 1, SETS_HEADERS.length).setValues([setRow]);
      } else {
        setsSheet.appendRow(setRow);
      }
    }

    // 2. Batch upsert Inventory rows
    const items = payload.inventory || [];
    if (items.length > 0) {
      const existingInv = invSheet.getDataRange().getValues();
      const rowIndexById = new Map();
      for (let i = 1; i < existingInv.length; i++) {
        rowIndexById.set(String(existingInv[i][0]), i + 1);
      }

      const toAppend = [];
      for (let j = 0; j < items.length; j++) {
        const r = items[j];
        const rowVals = [
          r.Record_ID,
          r.Set_Num,
          r.Part_Num,
          r.Part_Name,
          r.Color_Name,
          r.Color_Hex || '94A3B8',
          r.Part_Img_URL || '',
          Number(r.Qty_Required || 0),
          Number(r.Qty_Found || 0),
          Boolean(r.Is_Complete),
          r.BrickLink_Part_ID || '',
          r.BrickLink_Color_ID || '',
        ];

        const existingRow = rowIndexById.get(String(r.Record_ID));
        if (existingRow) {
          invSheet.getRange(existingRow, 1, 1, INVENTORY_HEADERS.length).setValues([rowVals]);
        } else {
          toAppend.push(rowVals);
        }
      }

      if (toAppend.length > 0) {
        invSheet
          .getRange(invSheet.getLastRow() + 1, 1, toAppend.length, INVENTORY_HEADERS.length)
          .setValues(toAppend);
      }
    }

    return jsonResponse_({
      ok: true,
      updated: items.length,
      message: 'Synced ' + items.length + ' parts to Google Sheets.',
    });
  } catch (err) {
    return jsonResponse_({ ok: false, message: String(err) });
  }
}
````

## File: src/components/PartCard.tsx
````typescript
import { useState } from 'react';
import { Check, CheckCheck, Minus, Plus, RotateCcw, ZoomIn } from 'lucide-react';
import type { LegoPart } from '../types/lego';
import { getPartStatus } from '../services/importExport';

interface PartCardProps {
  part: LegoPart;
  onChangeQty: (partId: string, nextQty: number) => void;
  onZoomPart: (part: LegoPart) => void;
}

function getSpecialPartBadges(part: LegoPart): Array<'Sticker' | 'Minifig'> {
  const name = part.name.toLowerCase();
  const partNum = part.partNum.toLowerCase();
  const badges: Array<'Sticker' | 'Minifig'> = [];

  if (name.includes('sticker') || partNum.includes('stk')) badges.push('Sticker');
  if (
    ['973', '970', '3626', '3815', '3816', '3817'].some((prefix) =>
      partNum.startsWith(prefix),
    ) ||
    name.includes('minifig')
  ) {
    badges.push('Minifig');
  }

  return badges;
}

export function PartCard({ part, onChangeQty, onZoomPart }: PartCardProps) {
  const [imgError, setImgError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const status = getPartStatus(part);
  const isDone = status === 'found';
  const isPartial = status === 'partial';
  const specialBadges = getSpecialPartBadges(part);

  const handleTapIncrement = () => {
    if (part.qtyFound < part.qtyRequired) {
      onChangeQty(part.id, part.qtyFound + 1);
    } else {
      onChangeQty(part.id, part.qtyRequired - 1);
    }
  };

  const swatchHex = `#${part.colorRgb.replace(/^#/, '')}`;

  return (
    <article
      className={`part-card relative rounded-2xl active:scale-[0.96] transition-[transform,opacity,border-color,box-shadow] duration-300 ease-[var(--ease-ios-spring)] ${
        isDone
          ? 'border-[1.5px] border-card-border bg-[#F8FAFC] dark:bg-[#13161C] opacity-55 hover:opacity-90'
          : isPartial
            ? 'border-2 border-lego-blue bg-surface shadow-sm'
            : 'border-[1.5px] border-card-border bg-surface shadow-xs hover:border-muted-gray/50'
      }`}
    >
      {/* Top Row: [●] Color Name  +  Bold Qty Multiplier (2x) or Green Checkmark */}
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className="lego-stud h-4 w-4 shrink-0"
            style={{ backgroundColor: swatchHex }}
            aria-hidden="true"
          />
          <span className="truncate text-xs font-semibold text-muted-gray">{part.colorName}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-[20px] font-extrabold leading-none tabular-nums text-stud-dark">
            {part.qtyRequired}x
          </span>
          {isDone && (
            <span
              key="completed"
              className="ios-pop-badge flex h-6 w-6 items-center justify-center rounded-full bg-baseplate-green text-white"
              aria-label="Completed"
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>

      {/* Center: High-Res Part Render on Pure White (#FFFFFF) + Part ID & Name */}
      <div className="relative flex flex-col px-3 pb-2.5 pt-2">
        <button
          type="button"
          onClick={() => onZoomPart(part)}
          aria-label={`Zoom image for ${part.colorName} ${part.name}`}
          title="Zoom part image"
          className="absolute right-3 top-2 z-[1] flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-slate-600 shadow-2xs transition hover:border-lego-blue hover:text-lego-blue"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleTapIncrement}
          aria-label={`${part.name}, ${part.colorName}, ${part.qtyFound} of ${part.qtyRequired} found. Tap to ${
            isDone ? 'decrement' : 'increment'
          }.`}
          className="group flex flex-col text-left focus-visible:rounded-xl"
        >
          <div className="mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-card-border/80 bg-white p-2 dark:border-white/10">
            {part.imageUrl && !imgError ? (
              <img
                src={part.imageUrl}
                alt={`${part.colorName} ${part.name}`}
                loading="lazy"
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImgError(true)}
                className={`h-full w-full object-contain transition-[transform,opacity] duration-200 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                } group-active:scale-95`}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-gray">
                <div
                  className="lego-stud mb-1.5 h-10 w-10"
                  style={{ backgroundColor: swatchHex }}
                />
                <span className="text-xs font-medium">No image</span>
              </div>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate font-mono text-[13px] font-medium text-muted-gray">
              {part.partNum}
              {part.isSpare ? ' • Spare' : ''}
            </p>
            {specialBadges.map((badge) => (
              <span
                key={badge}
                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                  badge === 'Sticker'
                    ? 'bg-lego-yellow/35 text-stud-dark'
                    : 'bg-lego-blue-tint text-lego-blue'
                }`}
              >
                {badge}
              </span>
            ))}
          </div>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-stud-dark">
            {part.name}
          </h3>
        </button>
      </div>

      {/* Bottom: Tactile Stepper / Check Bar */}
      <div
        className={`flex items-center gap-1.5 rounded-b-[14px] border-t px-2.5 py-2.5 ${
          isPartial
            ? 'border-lego-blue/25 bg-lego-blue-tint'
            : isDone
              ? 'border-card-border bg-surface dark:bg-[#13161C]'
              : 'border-card-border bg-canvas/50'
        }`}
      >
        <button
          type="button"
          onClick={() => onChangeQty(part.id, Math.max(0, part.qtyFound - 1))}
          disabled={part.qtyFound <= 0}
          aria-label={`Decrease found count for ${part.partNum}`}
          className="touch-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-card-border bg-surface text-stud-dark transition hover:bg-canvas active:scale-95 disabled:opacity-35"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleTapIncrement}
          className={`touch-target flex h-11 flex-1 items-center justify-center gap-1 rounded-xl text-sm font-extrabold tabular-nums transition active:scale-95 ${
            isDone
              ? 'bg-baseplate-green text-white hover:bg-baseplate-green-dark'
              : 'btn-brick-blue'
          }`}
        >
          {isDone ? (
            <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          )}
          <span
            key={`${part.qtyFound}-${part.qtyRequired}`}
            className="ios-pop-badge inline-block"
          >
            {part.qtyFound} / {part.qtyRequired}
          </span>
        </button>

        {part.qtyRequired > 1 && (
          <button
            type="button"
            onClick={() => onChangeQty(part.id, isDone ? 0 : part.qtyRequired)}
            aria-label={
              isDone
                ? `Reset ${part.partNum} to 0`
                : `Mark all ${part.qtyRequired} of ${part.partNum} found`
            }
            title={isDone ? 'Reset to 0' : 'Mark all found'}
            className={`touch-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
              isDone
                ? 'border-card-border bg-surface text-muted-gray hover:bg-canvas'
                : 'border-lego-yellow-dark/40 bg-lego-yellow text-stud-dark hover:bg-lego-yellow/90'
            }`}
          >
            {isDone ? (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            ) : (
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </article>
  );
}
````

## File: src/components/SetDashboard.tsx
````typescript
import { useId, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Boxes,
  CloudDownload,
  FileUp,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { LegoPart, LegoSet } from '../types/lego';

export interface SetWithProgress {
  set: LegoSet;
  totalRequired: number;
  totalFound: number;
}

interface SetDashboardProps {
  sets: SetWithProgress[];
  onAddSetByNumber: (setNum: string) => Promise<void>;
  onImportFile: (file: File) => Promise<void>;
  onLoadSampleSet: () => Promise<void>;
  onPullAllFromCloud: () => Promise<void>;
  onOpenSet: (setNum: string) => void;
  onDeleteSet: (setNum: string, deleteFromCloud?: boolean) => Promise<void>;
  hasApiKey: boolean;
  hasWebhook: boolean;
  onOpenSettings: () => void;
}

export function SetDashboard({
  sets,
  onAddSetByNumber,
  onImportFile,
  onLoadSampleSet,
  onPullAllFromCloud,
  onOpenSet,
  onDeleteSet,
  hasApiKey,
  hasWebhook,
  onOpenSettings,
}: SetDashboardProps) {
  const [setInput, setSetInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [alsoDeleteCloud, setAlsoDeleteCloud] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const setInputId = useId();
  const hintId = useId();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!setInput.trim()) return;
    setError(null);
    setLoading(true);
    try {
      await onAddSetByNumber(setInput);
      setSetInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load set.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      await onImportFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import file.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Add Set Card */}
      <section className="rounded-2xl border-[1.5px] border-card-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <form onSubmit={handleSubmit} className="flex-1 space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor={setInputId} className="text-base font-bold text-stud-dark">
                Add LEGO Set by Number
              </label>
              <span id={hintId} className="text-xs text-muted-gray">
                Auto-appends <code className="rounded bg-canvas px-1 py-0.5 font-mono">-1</code> if omitted (e.g.,{' '}
                <code className="rounded bg-canvas px-1 py-0.5 font-mono">77242</code>)
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id={setInputId}
                type="text"
                inputMode="text"
                value={setInput}
                onChange={(e) => setSetInput(e.target.value)}
                aria-describedby={hintId}
                placeholder="e.g. 77242 or 75192-1"
                className="h-12 flex-1 rounded-xl border border-card-border bg-canvas px-4 text-base font-semibold text-stud-dark placeholder:text-muted-gray focus:border-lego-blue focus:bg-surface"
              />
              <button
                type="submit"
                disabled={loading || !setInput.trim()}
                className="btn-brick-blue touch-target inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-bold disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-5 w-5" aria-hidden="true" />
                )}
                <span>Add Set</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,.txt"
              className="sr-only"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="touch-target inline-flex h-12 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-bold text-stud-dark transition hover:bg-canvas active:scale-[0.99]"
            >
              <FileUp className="h-4 w-4 text-lego-blue" aria-hidden="true" />
              <span>Import JSON / CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void onLoadSampleSet()}
              disabled={loading}
              className="btn-brick-yellow touch-target inline-flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Load Demo Set</span>
            </button>

            {hasWebhook && (
              <button
                type="button"
                onClick={async () => {
                  setError(null);
                  setLoading(true);
                  try {
                    await onPullAllFromCloud();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Failed to pull from cloud.');
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading}
                className="touch-target inline-flex h-12 items-center gap-2 rounded-xl border border-lego-blue/30 bg-lego-blue-tint px-4 text-sm font-bold text-lego-blue transition hover:bg-lego-blue/15"
              >
                <CloudDownload className="h-4 w-4" aria-hidden="true" />
                <span>Pull from Cloud</span>
              </button>
            )}
          </div>
        </div>

        {!hasApiKey && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lego-yellow-dark/40 bg-lego-yellow/20 px-4 py-3 text-sm text-stud-dark">
            <p>
              <strong>Rebrickable API Key not set:</strong> Add your free API key in Settings to fetch
              official set inventories, or use <strong>Import JSON / CSV</strong> /{' '}
              <strong>Load Demo Set</strong>.
            </p>
            <button
              type="button"
              onClick={onOpenSettings}
              className="btn-brick-blue rounded-lg px-3 py-1.5 text-xs font-bold"
            >
              Open Settings
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-brick-red/30 bg-brick-red/10 px-4 py-3 text-sm font-semibold text-brick-red"
          >
            {error}
          </div>
        )}
      </section>

      {/* Saved Sets Grid */}
      <section aria-labelledby="saved-sets-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="saved-sets-heading" className="text-lg font-bold text-stud-dark">
            Your Saved Sets ({sets.length})
          </h2>
        </div>

        {sets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-card-border bg-surface px-6 py-14 text-center">
            <Boxes className="mb-3 h-12 w-12 text-muted-gray" aria-hidden="true" />
            <h3 className="text-base font-bold text-stud-dark">No LEGO sets yet</h3>
            <p className="mt-1 max-w-md text-sm text-muted-gray">
              Enter a Rebrickable set number above, import a custom CSV/JSON parts list, or load the
              demo set to start checking off pieces.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sets.map(({ set, totalRequired, totalFound }, index) => {
              const pct = totalRequired > 0 ? Math.round((totalFound / totalRequired) * 100) : 0;
              const isComplete = totalRequired > 0 && totalFound >= totalRequired;
              const isConfirming = confirmDeleteId === set.setNum;

              return (
                <article
                  key={set.setNum}
                  className="flex flex-col justify-between rounded-2xl border border-card-border bg-surface p-4 shadow-sm transition-transform duration-200 ease-out hover:border-muted-gray/50 active:scale-[0.98]"
                  style={{
                    animation: 'iosCardStagger 320ms var(--ease-ios-spring) backwards',
                    animationDelay: `${Math.min(index * 18, 240)}ms`,
                  }}
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-canvas p-1.5">
                        {set.imageUrl ? (
                          <img
                            src={set.imageUrl}
                            alt={set.name}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Boxes className="h-8 w-8 text-muted-gray" aria-hidden="true" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-stud-dark px-2 py-0.5 font-mono text-xs font-bold text-surface">
                            {set.setNum}
                          </span>
                          {set.year && (
                            <span className="text-xs font-medium text-muted-gray">{set.year}</span>
                          )}
                        </div>
                        <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-stud-dark">
                          {set.name}
                        </h3>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                        <span className={isComplete ? 'text-baseplate-green' : 'text-stud-dark'}>
                          {totalFound} / {totalRequired} pieces found
                        </span>
                        <span className={isComplete ? 'text-baseplate-green' : 'text-lego-blue'}>
                          {pct}%
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-canvas p-0.5 ring-1 ring-card-border">
                        <div
                          className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isComplete ? 'bg-baseplate-green' : 'bg-lego-blue'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 space-y-2.5 border-t border-card-border pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSet(set.setNum)}
                        className="btn-brick-blue touch-target inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-transform duration-200 active:scale-[0.98]"
                      >
                        <span>Open Checklist</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void onDeleteSet(set.setNum, alsoDeleteCloud);
                              setConfirmDeleteId(null);
                              setAlsoDeleteCloud(false);
                            }}
                            className="touch-target h-11 rounded-xl bg-brick-red px-3 text-xs font-bold text-white hover:bg-brick-red-dark"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setAlsoDeleteCloud(false);
                            }}
                            className="touch-target h-11 rounded-xl border border-card-border px-3 text-xs font-semibold text-muted-gray hover:bg-canvas"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(set.setNum);
                            setAlsoDeleteCloud(false);
                          }}
                          aria-label={`Delete set ${set.setNum}`}
                          className="touch-target flex h-11 w-11 items-center justify-center rounded-xl border border-card-border text-muted-gray transition hover:border-brick-red/30 hover:bg-brick-red/10 hover:text-brick-red"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {isConfirming && hasWebhook && (
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-brick-red/5 px-2.5 py-1.5 text-xs font-semibold text-brick-red">
                        <input
                          type="checkbox"
                          checked={alsoDeleteCloud}
                          onChange={(e) => setAlsoDeleteCloud(e.target.checked)}
                          className="h-4 w-4 rounded accent-brick-red"
                        />
                        <span>Also delete from Google Sheets</span>
                      </label>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function computeSetProgress(parts: LegoPart[]): {
  totalRequired: number;
  totalFound: number;
} {
  let totalRequired = 0;
  let totalFound = 0;
  for (const p of parts) {
    totalRequired += p.qtyRequired;
    totalFound += Math.min(p.qtyRequired, p.qtyFound);
  }
  return { totalRequired, totalFound };
}
````

## File: src/services/sheetsSync.ts
````typescript
import type {
  LegoPart,
  LegoSet,
  SheetInventoryRow,
  SheetSetRow,
  SyncResult,
} from '../types/lego';

export function buildSheetSetRow(set: LegoSet, parts: LegoPart[]): SheetSetRow {
  let totalParts = 0;
  let foundParts = 0;
  for (const p of parts) {
    totalParts += p.qtyRequired;
    foundParts += Math.min(p.qtyRequired, p.qtyFound);
  }
  return {
    Set_Num: set.setNum,
    Set_Name: set.name,
    Set_Img_URL: set.imageUrl ?? '',
    Total_Parts: totalParts || set.numParts,
    Found_Parts: foundParts,
    Status: totalParts > 0 && foundParts >= totalParts ? 'complete' : 'in_progress',
    Last_Updated: set.updatedAt,
  };
}

export function buildSheetInventoryRows(parts: LegoPart[]): SheetInventoryRow[] {
  return parts.map((p) => ({
    Record_ID: `${p.setId}_${p.partNum}_${p.colorId}`,
    Set_Num: p.setId,
    Part_Num: p.partNum,
    Part_Name: p.name,
    Color_Name: p.colorName,
    Color_Hex: p.colorRgb.replace(/^#/, ''),
    Part_Img_URL: p.imageUrl ?? '',
    Qty_Required: p.qtyRequired,
    Qty_Found: p.qtyFound,
    Is_Complete: p.qtyFound >= p.qtyRequired,
    BrickLink_Part_ID: p.brickLinkPartId ?? '',
    BrickLink_Color_ID: p.brickLinkColorId ?? '',
  }));
}

/**
 * Pushes a set and its inventory rows to the 2-tab Google Sheet (`Sets` + `Inventory`).
 * Uses `Content-Type: text/plain;charset=utf-8` so the browser performs a simple
 * CORS request without an OPTIONS preflight (which Apps Script does not handle).
 */
export async function pushSetToSheets(
  webhookUrl: string,
  set: LegoSet,
  parts: LegoPart[],
): Promise<SyncResult> {
  const url = webhookUrl.trim();
  if (!url) {
    return { ok: false, message: 'No Google Sheets Webhook URL configured in Settings.' };
  }

  const setRow = buildSheetSetRow(set, parts);
  const inventory = buildSheetInventoryRows(parts);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'syncSet',
      set: setRow,
      inventory,
    }),
  });

  if (!response.ok) {
    throw new Error(`Google Sheets sync failed (${response.status}).`);
  }

  const data = (await response.json()) as { ok?: boolean; message?: string; updated?: number };
  if (data.ok === false) {
    throw new Error(data.message || 'Apps Script returned an error.');
  }

  return {
    ok: true,
    message: data.message || `Synced ${inventory.length} parts to Google Sheets.`,
    updatedCount: data.updated ?? inventory.length,
  };
}

export interface PullSheetsResponse {
  sets: SheetSetRow[];
  inventory: SheetInventoryRow[];
}

/**
 * Pulls sets and inventory from the Google Apps Script Web App.
 * Pass `setId` to filter to a single set, or omit to pull all sets for cross-device restore.
 */
export async function pullFromSheets(
  webhookUrl: string,
  setId?: string,
): Promise<PullSheetsResponse> {
  const url = webhookUrl.trim();
  if (!url) {
    throw new Error('No Google Sheets Webhook URL configured in Settings.');
  }

  const target = new URL(url);
  if (setId) {
    target.searchParams.set('setId', setId);
  }

  const response = await fetch(target.toString(), { method: 'GET' });
  if (!response.ok) {
    throw new Error(`Failed to fetch from Google Sheets (${response.status}).`);
  }

  const data = (await response.json()) as {
    ok?: boolean;
    sets?: SheetSetRow[];
    inventory?: SheetInventoryRow[];
    message?: string;
  };
  if (data.ok === false) {
    throw new Error(data.message || 'Apps Script returned an error.');
  }

  return {
    sets: Array.isArray(data.sets) ? data.sets : [],
    inventory: Array.isArray(data.inventory) ? data.inventory : [],
  };
}

export async function deleteSetFromSheets(
  webhookUrl: string,
  setNum: string,
): Promise<SyncResult> {
  const url = webhookUrl.trim();
  if (!url) {
    return { ok: false, message: 'No Google Sheets Webhook URL configured.' };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'deleteSet', setNum }),
  });

  if (!response.ok) {
    throw new Error(`Failed to delete set from Google Sheets (${response.status}).`);
  }

  const data = (await response.json()) as { ok?: boolean; message?: string };
  if (data.ok === false) {
    throw new Error(data.message || 'Apps Script returned an error.');
  }

  return { ok: true, message: data.message || `Deleted ${setNum} from Google Sheets.` };
}
````

## File: src/types/lego.ts
````typescript
export type PartStatus = 'missing' | 'partial' | 'found';

export type PartFilterMode = 'all' | 'remaining' | 'completed';

export type CloudSyncState = 'idle' | 'saved_local' | 'syncing' | 'synced' | 'error';

export interface LegoPart {
  /** Unique key within a set: `${partNum}__${colorId}` */
  id: string;
  setId: string;
  partNum: string;
  name: string;
  colorId: number;
  colorName: string;
  /** Hex color without leading #, e.g. "C91A09" */
  colorRgb: string;
  qtyRequired: number;
  qtyFound: number;
  imageUrl: string | null;
  partUrl?: string;
  isSpare?: boolean;
  brickLinkPartId?: string;
  brickLinkColorId?: string;
  updatedAt: string;
}

export interface LegoSet {
  /** Normalized set number, e.g. "77242-1" */
  setNum: string;
  name: string;
  year?: number;
  numParts: number;
  imageUrl: string | null;
  source: 'rebrickable' | 'custom' | 'sample' | 'cloud';
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
}

export interface AppSettings {
  rebrickableApiKey: string;
  geminiApiKey: string;
  sheetsWebhookUrl: string;
  autoSyncOnChange: boolean;
  hideCompletedToBottom: boolean;
  includeSpareParts: boolean;
  darkMode: boolean;
}

/** Tab 1 (`Sets`) schema in LEGO_Inventory_DB */
export interface SheetSetRow {
  Set_Num: string;
  Set_Name: string;
  Set_Img_URL: string;
  Total_Parts: number;
  Found_Parts: number;
  Status: 'complete' | 'in_progress';
  Last_Updated: string;
}

/** Tab 2 (`Inventory`) schema in LEGO_Inventory_DB */
export interface SheetInventoryRow {
  Record_ID: string;
  Set_Num: string;
  Part_Num: string;
  Part_Name: string;
  Color_Name: string;
  Color_Hex: string;
  Part_Img_URL: string;
  Qty_Required: number;
  Qty_Found: number;
  Is_Complete: boolean;
  BrickLink_Part_ID?: string;
  BrickLink_Color_ID?: string;
}

export interface SyncResult {
  ok: boolean;
  message: string;
  updatedCount?: number;
}
````

## File: tsconfig.tsbuildinfo
````
{"root":["./src/app.tsx","./src/main.tsx","./src/vite-env.d.ts","./src/components/exportmissingmodal.tsx","./src/components/modaldialog.tsx","./src/components/partcard.tsx","./src/components/partzoommodal.tsx","./src/components/partschecklist.tsx","./src/components/scanpartsmodal.tsx","./src/components/setdashboard.tsx","./src/components/settingsmodal.tsx","./src/services/geminivision.ts","./src/services/importexport.ts","./src/services/rebrickable.ts","./src/services/sheetssync.ts","./src/services/storage.ts","./src/types/lego.ts"],"version":"5.9.3"}
````

## File: vite.config.ts
````typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Relative base './' ensures static builds work on GitHub Pages
// whether deployed at root or under /<repo-name>/.
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.svg'],
      manifest: {
        name: 'ROG Bricks — LEGO Parts List',
        short_name: 'ROG Bricks',
        description: 'Tablet-first offline PWA to check off physical LEGO parts and export missing pieces.',
        theme_color: '#FFCF00',
        background_color: '#F2F3F5',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.rebrickable\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'rebrickable-images',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
});
````

## File: src/components/PartsChecklist.tsx
````typescript
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Boxes,
  Camera,
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Download,
  Loader2,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { CloudSyncState, LegoPart, LegoSet, PartFilterMode } from '../types/lego';
import { getPartStatus } from '../services/importExport';
import { PartCard } from './PartCard';

interface PartsChecklistProps {
  set: LegoSet;
  parts: LegoPart[];
  moveCompletedToBottom: boolean;
  onToggleMoveCompleted: (val: boolean) => void;
  onChangePartQty: (partId: string, nextQty: number) => void;
  onBatchCompleteParts: (partIds: string[]) => void;
  onZoomPart: (part: LegoPart) => void;
  onBackToSets: () => void;
  onOpenExportModal: () => void;
  onOpenScanModal: () => void;
  hasWebhook: boolean;
  syncState: CloudSyncState;
  onPushToSheets: () => Promise<void>;
  onPullFromSheets: () => Promise<void>;
  syncMessage: string | null;
}

export function PartsChecklist({
  set,
  parts,
  moveCompletedToBottom,
  onToggleMoveCompleted,
  onChangePartQty,
  onBatchCompleteParts,
  onZoomPart,
  onBackToSets,
  onOpenExportModal,
  onOpenScanModal,
  hasWebhook,
  syncState,
  onPushToSheets,
  onPullFromSheets,
  syncMessage,
}: PartsChecklistProps) {
  const [filterMode, setFilterMode] = useState<PartFilterMode>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncing, setSyncing] = useState<'push' | 'pull' | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'color' | 'most_needed' | 'part_id'>('color');
  const [keepAwake, setKeepAwake] = useState(false);
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const bulkConfirmTimerRef = useRef<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const previousCardRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    let cancelled = false;

    const acquireWakeLock = async () => {
      if (!keepAwake || !wakeLockSupported || document.visibilityState !== 'visible') return;
      try {
        if (!wakeLockRef.current) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          wakeLockRef.current.addEventListener(
            'release',
            () => {
              if (!cancelled) wakeLockRef.current = null;
            },
            { once: true },
          );
        }
      } catch {
        wakeLockRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void acquireWakeLock();
    };

    void acquireWakeLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [keepAwake, wakeLockSupported]);

  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
      if (bulkConfirmTimerRef.current) {
        window.clearTimeout(bulkConfirmTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!keepAwake && wakeLockRef.current) {
      void wakeLockRef.current.release();
      wakeLockRef.current = null;
    }
  }, [keepAwake]);

  const stats = useMemo(() => {
    let totalRequired = 0;
    let totalFound = 0;
    let remainingLots = 0;
    let completedLots = 0;

    for (const p of parts) {
      totalRequired += p.qtyRequired;
      totalFound += Math.min(p.qtyRequired, p.qtyFound);
      if (p.qtyFound >= p.qtyRequired) {
        completedLots++;
      } else {
        remainingLots++;
      }
    }

    const pct = totalRequired > 0 ? Math.round((totalFound / totalRequired) * 100) : 0;
    return {
      totalRequired,
      totalFound,
      missingPieces: Math.max(0, totalRequired - totalFound),
      remainingLots,
      completedLots,
      pct,
    };
  }, [parts]);

  const colorOptions = useMemo(() => {
    const map = new Map<string, { name: string; rgb: string; count: number }>();
    for (const p of parts) {
      const existing = map.get(p.colorName);
      if (existing) {
        existing.count += p.qtyRequired;
      } else {
        map.set(p.colorName, { name: p.colorName, rgb: p.colorRgb, count: p.qtyRequired });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [parts]);

  const filteredParts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = parts.filter((p) => {
      const status = getPartStatus(p);
      if (filterMode === 'remaining' && status === 'found') return false;
      if (filterMode === 'completed' && status !== 'found') return false;
      if (selectedColor !== 'all' && p.colorName !== selectedColor) return false;
      if (q && !p.partNum.toLowerCase().includes(q) && !p.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const compareSelectedSort = (a: LegoPart, b: LegoPart): number => {
      if (sortBy === 'color') {
        const colorOrder = a.colorName.localeCompare(b.colorName);
        return colorOrder !== 0
          ? colorOrder
          : a.partNum.localeCompare(b.partNum, undefined, { numeric: true });
      }
      if (sortBy === 'most_needed') {
        const neededDifference =
          b.qtyRequired - b.qtyFound - (a.qtyRequired - a.qtyFound);
        return neededDifference !== 0
          ? neededDifference
          : b.qtyRequired - a.qtyRequired;
      }
      if (sortBy === 'part_id') {
        return a.partNum.localeCompare(b.partNum, undefined, { numeric: true });
      }
      return 0;
    };

    if (moveCompletedToBottom && filterMode === 'all') {
      return [...list].sort((a, b) => {
        const aDone = a.qtyFound >= a.qtyRequired ? 1 : 0;
        const bDone = b.qtyFound >= b.qtyRequired ? 1 : 0;
        return aDone !== bDone ? aDone - bDone : compareSelectedSort(a, b);
      });
    }

    return sortBy === 'default' ? list : [...list].sort(compareSelectedSort);
  }, [parts, filterMode, selectedColor, searchQuery, moveCompletedToBottom, sortBy]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const previousRects = previousCardRectsRef.current;
    const nextRects = new Map<string, DOMRect>();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    grid.querySelectorAll<HTMLElement>('[data-part-id]').forEach((card) => {
      const partId = card.dataset.partId;
      if (!partId) return;
      const nextRect = card.getBoundingClientRect();
      nextRects.set(partId, nextRect);
      const previousRect = previousRects.get(partId);

      if (!reduceMotion && previousRect) {
        const deltaX = previousRect.left - nextRect.left;
        const deltaY = previousRect.top - nextRect.top;
        if (deltaX !== 0 || deltaY !== 0) {
          card.animate(
            [
              { transform: `translate(${deltaX}px, ${deltaY}px)`, zIndex: '2' },
              { transform: 'translate(0, 0)', zIndex: '1' },
            ],
            {
              duration: 360,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
          );
        }
      }
    });

    previousCardRectsRef.current = nextRects;
  }, [filteredParts]);

  const unfoundVisibleCount = useMemo(
    () => filteredParts.filter((p) => p.qtyFound < p.qtyRequired).length,
    [filteredParts],
  );
  const showBulkComplete =
    (selectedColor !== 'all' || searchQuery.trim() !== '') && unfoundVisibleCount > 0;

  useEffect(() => {
    setBulkConfirm(false);
  }, [selectedColor, searchQuery, filterMode]);

  const handleBulkComplete = () => {
    if (!bulkConfirm) {
      setBulkConfirm(true);
      if (bulkConfirmTimerRef.current) window.clearTimeout(bulkConfirmTimerRef.current);
      bulkConfirmTimerRef.current = window.setTimeout(() => setBulkConfirm(false), 4000);
      return;
    }
    const partIds = filteredParts
      .filter((p) => p.qtyFound < p.qtyRequired)
      .map((p) => p.id);
    if (partIds.length > 0) onBatchCompleteParts(partIds);
    setBulkConfirm(false);
  };

  const handleSync = async (mode: 'push' | 'pull') => {
    setSyncing(mode);
    try {
      if (mode === 'push') {
        await onPushToSheets();
      } else {
        await onPullFromSheets();
      }
    } finally {
      setSyncing(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      {/* 100% Celebration Banner */}
      {stats.pct === 100 && stats.totalRequired > 0 && (
        <div
          role="status"
          className="ios-view-enter flex items-center justify-center gap-2.5 rounded-2xl border-2 border-baseplate-green bg-lego-yellow px-4 py-3 text-center shadow-xs"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-baseplate-green" aria-hidden="true" />
          <p className="text-sm font-extrabold text-stud-dark sm:text-base">
            All Parts Accounted For! Ready to Build.
          </p>
        </div>
      )}

      {/* Top Set Summary & Master Progress Bar */}
      <section className="rounded-2xl border-[1.5px] border-card-border bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Back + Thumbnail + Set Number & Name */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToSets}
              className="touch-target flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-card-border bg-canvas px-3.5 text-sm font-bold text-stud-dark transition hover:bg-slate-200/70"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sets</span>
            </button>

            <div className="hidden h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-card-border bg-surface p-1 sm:flex">
              {set.imageUrl ? (
                <img src={set.imageUrl} alt={set.name} className="h-full w-full object-contain" />
              ) : (
                <Boxes className="h-6 w-6 text-muted-gray" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-stud-dark px-2 py-0.5 font-mono text-xs font-semibold text-surface">
                  {set.setNum}
                </span>
                {set.year && <span className="text-xs font-semibold text-muted-gray">{set.year}</span>}
              </div>
              <h2 className="mt-0.5 truncate text-xl font-bold tracking-tight text-stud-dark sm:text-[22px]">
                {set.name}
              </h2>
            </div>
          </div>

          {/* Right: Sync Status Pill + Sync Buttons + Brick Red Outline Missing Parts Button */}
          <div className="flex flex-wrap items-center gap-2">
            {hasWebhook && (
              <>
                {syncState !== 'idle' && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                      syncState === 'synced'
                        ? 'border-baseplate-green/30 bg-baseplate-green/10 text-baseplate-green'
                        : syncState === 'syncing'
                          ? 'border-lego-blue/30 bg-lego-blue-tint text-lego-blue'
                          : syncState === 'error'
                            ? 'border-brick-red/30 bg-brick-red/10 text-brick-red'
                            : 'border-lego-yellow-dark/40 bg-lego-yellow/25 text-stud-dark'
                    }`}
                  >
                    {syncState === 'synced' && 'Synced ✓'}
                    {syncState === 'syncing' && 'Syncing...'}
                    {syncState === 'saved_local' && 'Saved Locally'}
                    {syncState === 'error' && 'Sync Error'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void handleSync('pull')}
                  disabled={syncing !== null}
                  className="touch-target inline-flex h-11 items-center gap-1.5 rounded-xl border border-card-border bg-surface px-3.5 text-sm font-semibold text-stud-dark transition hover:bg-canvas disabled:opacity-50"
                >
                  {syncing === 'pull' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CloudDownload className="h-4 w-4 text-lego-blue" aria-hidden="true" />
                  )}
                  <span>Pull Sheet</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSync('push')}
                  disabled={syncing !== null}
                  className="btn-brick-blue touch-target inline-flex h-11 items-center gap-1.5 rounded-xl px-3.5 text-sm font-bold disabled:opacity-50"
                >
                  {syncing === 'push' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CloudUpload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Sync Now</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenScanModal}
              className="btn-brick-yellow touch-target inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Scan Parts</span>
            </button>

            <button
              type="button"
              onClick={onOpenExportModal}
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border-2 border-brick-red bg-surface px-4 text-sm font-bold text-brick-red transition hover:bg-brick-red hover:text-white active:scale-[0.99]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Missing Parts ({stats.missingPieces})</span>
            </button>
          </div>
        </div>

        {/* Master Set Progress Bar (16px pill track in Instruction Blue / Baseplate Green at 100%) */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold tabular-nums sm:text-sm">
            <span className="text-stud-dark">
              {stats.totalFound} / {stats.totalRequired} pieces
            </span>
            <span className={stats.pct === 100 ? 'text-baseplate-green' : 'text-lego-blue'}>
              {stats.pct}%
            </span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-canvas p-0.5 ring-1 ring-card-border">
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                stats.pct === 100 ? 'bg-baseplate-green' : 'bg-lego-blue'
              }`}
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>

        {syncMessage && (
          <p className="mt-2.5 text-xs font-semibold text-baseplate-green" role="status">
            {syncMessage}
          </p>
        )}
      </section>

      {/* Sticky Filter & Color-Sort Control Strip */}
      <section
        aria-label="Part filters"
        className="sticky top-[74px] z-10 space-y-3 rounded-2xl border-[1.5px] border-card-border bg-surface/95 p-3.5 shadow-xs backdrop-blur-sm"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Status Segmented Control */}
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-xl bg-canvas p-1"
            role="group"
            aria-label="Completion filter"
          >
            {(
              [
                { id: 'all', label: `All (${parts.length})` },
                { id: 'remaining', label: `Missing (${stats.remainingLots})` },
                { id: 'completed', label: `Found (${stats.completedLots})` },
              ] as const
            ).map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  aria-pressed={active}
                  className={`touch-target h-10 rounded-lg px-3.5 text-sm font-bold tabular-nums transition-all duration-150 active:scale-[0.97] ${
                    active
                      ? 'bg-lego-yellow text-stud-dark shadow-xs'
                      : 'text-muted-gray hover:text-stud-dark'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search + Done to Bottom toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[190px] flex-1 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-gray"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter by part ID or name"
                placeholder="Search Part ID or name..."
                className="h-11 w-full rounded-xl border border-card-border bg-canvas pl-9 pr-3 text-sm text-stud-dark placeholder:text-muted-gray focus:border-lego-blue focus:bg-surface"
              />
            </div>

            <button
              type="button"
              onClick={() => onToggleMoveCompleted(!moveCompletedToBottom)}
              aria-pressed={moveCompletedToBottom}
              className={`touch-target inline-flex h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                moveCompletedToBottom
                  ? 'border-lego-blue/30 bg-lego-blue-tint text-lego-blue'
                  : 'border-card-border bg-surface text-muted-gray hover:bg-canvas'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Done to Bottom</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'default' | 'color' | 'most_needed' | 'part_id')
              }
              aria-label="Sort parts"
              className="touch-target h-11 max-w-[150px] rounded-xl border border-card-border bg-surface px-3 text-xs font-bold text-stud-dark"
            >
              <option value="default">Sort: Default</option>
              <option value="color">Sort: Color</option>
              <option value="most_needed">Sort: Most Needed</option>
              <option value="part_id">Sort: Part ID</option>
            </select>

            {wakeLockSupported && (
              <button
                type="button"
                onClick={() => setKeepAwake((prev) => !prev)}
                aria-pressed={keepAwake}
                className={`touch-target inline-flex h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                  keepAwake
                    ? 'border-lego-blue/30 bg-lego-blue-tint text-lego-blue'
                    : 'border-card-border bg-surface text-muted-gray hover:bg-canvas'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{keepAwake ? 'Keep Awake On' : 'Keep Awake'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontally Scrollable Color Filter Pills with 1x1 LEGO Stud Swatches */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Filter by brick color"
        >
          <button
            type="button"
            onClick={() => setSelectedColor('all')}
            aria-pressed={selectedColor === 'all'}
            className={`touch-target shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-all duration-150 active:scale-[0.97] ${
              selectedColor === 'all'
                ? 'border-stud-dark bg-stud-dark text-surface'
                : 'border-card-border bg-canvas text-stud-dark hover:bg-slate-200/70'
            }`}
          >
            All Colors
          </button>

          {colorOptions.map((c) => {
            const active = selectedColor === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(active ? 'all' : c.name)}
                aria-pressed={active}
                className={`touch-target inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition-all duration-150 active:scale-[0.97] ${
                  active
                    ? 'border-lego-blue bg-lego-blue-tint font-bold text-lego-blue ring-1 ring-lego-blue'
                    : 'border-card-border bg-surface text-stud-dark hover:bg-canvas'
                }`}
              >
                <span
                  className="lego-stud h-4 w-4 shrink-0"
                  style={{ backgroundColor: `#${c.rgb.replace(/^#/, '')}` }}
                  aria-hidden="true"
                />
                <span>
                  {c.name} ({c.count})
                </span>
              </button>
            );
          })}
        </div>

        {showBulkComplete && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleBulkComplete}
              aria-label={
                bulkConfirm
                  ? `Confirm check all ${unfoundVisibleCount} visible parts`
                  : `Check all ${unfoundVisibleCount} visible parts`
              }
              className={`ios-view-enter touch-target inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-all duration-150 active:scale-[0.97] ${
                bulkConfirm
                  ? 'border-brick-red/40 bg-brick-red text-white'
                  : 'border-lego-blue/30 bg-lego-blue-tint text-lego-blue'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {bulkConfirm
                  ? `Confirm Check All (${unfoundVisibleCount})`
                  : `Check All Visible (${unfoundVisibleCount})`}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Parts Grid */}
      {filteredParts.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-card-border bg-surface px-6 py-12 text-center">
          <p className="text-base font-bold text-stud-dark">No parts match the current filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilterMode('all');
              setSelectedColor('all');
              setSearchQuery('');
            }}
            className="btn-brick-blue mt-3 rounded-xl px-4 py-2.5 text-sm font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div ref={gridRef} className="parts-grid">
          {filteredParts.map((part, index) => (
            <div
              key={part.id}
              data-part-id={part.id}
              className="ios-card-stagger"
              style={{
                animation: 'iosCardStagger 320ms var(--ease-ios-spring) backwards',
                animationDelay: `${Math.min(index * 18, 240)}ms`,
              }}
            >
              <PartCard
                part={part}
                onChangeQty={onChangePartQty}
                onZoomPart={onZoomPart}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
````

## File: src/services/geminiVision.ts
````typescript
import type { LegoPart } from '../types/lego';

export type ScanConfidence = 'high' | 'medium' | 'low';

export interface RecognizedPartProposal {
  /** Local proposal row ID */
  proposalId: string;
  matchedPart: LegoPart;
  count: number;
  confidence: ScanConfidence;
  reason?: string;
  selected: boolean;
}

export interface ScanAnalysisResult {
  notes: string;
  proposals: RecognizedPartProposal[];
}

/**
 * Resizes a camera/gallery image file on an offscreen canvas so uploads are fast
 * and crisp without sending multi-megabyte raw photos.
 */
export async function resizeImageForVision(
  file: File,
  maxDimension = 1280,
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image canvas.');
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1] ?? '';
    return {
      base64,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
    };
  } finally {
    bitmap.close();
  }
}

interface GeminiRawMatch {
  partNum: string;
  colorName: string;
  count: number;
  confidence: ScanConfidence;
  reason?: string;
}

interface GeminiRawResponse {
  notes?: string;
  matches?: GeminiRawMatch[];
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    notes: {
      type: 'string',
      description: 'Brief note about lighting, overlapping pieces, or any ambiguous parts.',
    },
    matches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          partNum: { type: 'string' },
          colorName: { type: 'string' },
          count: { type: 'integer' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          reason: { type: 'string' },
        },
        required: ['partNum', 'colorName', 'count', 'confidence'],
      },
    },
  },
  required: ['matches'],
};

/**
 * Calls Gemini Vision (`gemini-2.5-flash`) with structured JSON output to match
 * physical LEGO parts in the photo against the set's remaining unfound inventory.
 */
export async function recognizeLegoPartsInImage(
  apiKey: string,
  base64Image: string,
  mimeType: string,
  remainingParts: LegoPart[],
): Promise<ScanAnalysisResult> {
  const key = apiKey.trim();
  if (!key) {
    throw new Error('Add your Gemini API key in Settings to use AI Photo Scan.');
  }

  if (remainingParts.length === 0) {
    return { notes: 'All parts in this set are already marked found!', proposals: [] };
  }

  const candidateList = remainingParts.map((p) => ({
    partNum: p.partNum,
    colorName: p.colorName,
    name: p.name,
    qtyNeeded: Math.max(0, p.qtyRequired - p.qtyFound),
  }));

  const prompt = [
    'You are a LEGO set inventory assistant.',
    'Identify every LEGO piece visible in the photo and match each one ONLY to the candidate parts from this specific set listed below.',
    'Rules:',
    '- Use exact `partNum` and `colorName` values from the candidate list.',
    '- Count how many of each matched part+color appear in the photo (do not exceed `qtyNeeded` unless clearly more are shown).',
    '- If a piece is ambiguous (e.g. Black vs Dark Bluish Gray, or 1x3 vs 1x4 plate), pick the best candidate and set confidence to "medium" or "low" with a short `reason`.',
    '- Do not invent part numbers not in the candidate list.',
    '',
    'Candidate remaining parts (JSON):',
    JSON.stringify(candidateList),
  ].join('\n');

  const FLASH_MODELS = ['gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  const requestBody = JSON.stringify({
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: RESPONSE_SCHEMA,
    },
  });

  const callModel = (modelName: string) => {
    const cleanModel = modelName.replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${encodeURIComponent(
      key,
    )}`;
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: requestBody,
    });
  };

  let response: Response | null = null;
  const triedModels = new Set<string>();

  for (const model of FLASH_MODELS) {
    triedModels.add(model);
    const attempt = await callModel(model);
    response = attempt;
    // Retry next model on 404 (not found) or 503 (temporary high demand)
    if (attempt.status !== 404 && attempt.status !== 503) break;
  }

  // If preset models returned 404 or 503, query ListModels for any other active Flash model
  if (response && (response.status === 404 || response.status === 503)) {
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
    );
    if (listRes.ok) {
      const listData = (await listRes.json()) as {
        models?: Array<{ name: string; supportedGenerationMethods?: string[] }>;
      };
      const candidates = (listData.models ?? []).filter(
        (m) =>
          m.supportedGenerationMethods?.includes('generateContent') &&
          m.name.includes('gemini') &&
          m.name.includes('flash') &&
          !m.name.includes('tts') &&
          !m.name.includes('image') &&
          !m.name.includes('live') &&
          !triedModels.has(m.name.replace(/^models\//, '')),
      );
      for (const candidate of candidates.slice(0, 3)) {
        const attempt = await callModel(candidate.name);
        response = attempt;
        if (attempt.status !== 404 && attempt.status !== 503) break;
      }
    }
  }

  if (!response) {
    throw new Error('Could not reach Gemini API.');
  }

  if (!response.ok) {
    const rawErr = await response.text();
    let parsedMsg = rawErr.slice(0, 180);
    try {
      const errJson = JSON.parse(rawErr) as { error?: { message?: string } };
      if (errJson.error?.message) parsedMsg = errJson.error.message;
    } catch {
      // Keep raw snippet
    }
    if (response.status === 503) {
      throw new Error(`Gemini servers are temporarily busy (503): ${parsedMsg}`);
    }
    if (response.status === 429) {
      throw new Error('Gemini API rate limit reached. Wait a few seconds and try again.');
    }
    throw new Error(`Gemini API error (${response.status}): ${parsedMsg}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try a clearer photo.');
  }

  const parsed = JSON.parse(rawText) as GeminiRawResponse;
  const rawMatches = Array.isArray(parsed.matches) ? parsed.matches : [];

  // Map proposals back to actual LegoPart records in remainingParts
  const byExactKey = new Map<string, LegoPart>();
  const byPartNum = new Map<string, LegoPart[]>();
  for (const p of remainingParts) {
    byExactKey.set(`${p.partNum.toLowerCase()}__${p.colorName.toLowerCase()}`, p);
    const arr = byPartNum.get(p.partNum.toLowerCase()) ?? [];
    arr.push(p);
    byPartNum.set(p.partNum.toLowerCase(), arr);
  }

  // Merge duplicate proposals for the same part.id
  const merged = new Map<string, RecognizedPartProposal>();

  rawMatches.forEach((m, idx) => {
    const pNum = String(m.partNum ?? '').trim().toLowerCase();
    const cName = String(m.colorName ?? '').trim().toLowerCase();

    let matched = byExactKey.get(`${pNum}__${cName}`);
    if (!matched) {
      const samePart = byPartNum.get(pNum);
      if (samePart && samePart.length === 1) {
        matched = samePart[0];
      }
    }
    if (!matched) return;

    const maxAddable = Math.max(1, matched.qtyRequired - matched.qtyFound);
    const count = Math.max(1, Math.min(maxAddable, Number(m.count) || 1));

    const existing = merged.get(matched.id);
    if (existing) {
      existing.count = Math.min(maxAddable, existing.count + count);
      return;
    }

    const confidence: ScanConfidence =
      m.confidence === 'high' || m.confidence === 'medium' || m.confidence === 'low'
        ? m.confidence
        : 'medium';

    merged.set(matched.id, {
      proposalId: `${matched.id}__${idx}`,
      matchedPart: matched,
      count,
      confidence,
      reason: m.reason,
      selected: confidence !== 'low',
    });
  });

  return {
    notes: parsed.notes || '',
    proposals: Array.from(merged.values()),
  };
}
````

## File: src/services/storage.ts
````typescript
import type { AppSettings, LegoPart, LegoSet } from '../types/lego';

const SETTINGS_KEY = 'lego_parts_settings_v1';
const ACTIVE_SET_KEY = 'lego_parts_active_set_v1';
const FALLBACK_SETS_KEY = 'lego_parts_sets_fallback_v1';
const FALLBACK_PARTS_KEY = 'lego_parts_parts_fallback_v1';

const DB_NAME = 'lego_parts_db';
const DB_VERSION = 2;
const STORE_SETS = 'sets';
const STORE_PARTS = 'parts';
const STORE_META = 'meta';

export const DEFAULT_SETTINGS: AppSettings = {
  rebrickableApiKey: '',
  geminiApiKey: '',
  sheetsWebhookUrl: '',
  autoSyncOnChange: false,
  hideCompletedToBottom: true,
  includeSpareParts: false,
  darkMode: false,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  void saveSettingsToDb(settings);
}

async function saveSettingsToDb(settings: AppSettings): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: 'settings', value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IndexedDB errors; localStorage already has the settings
  }
}

export async function hydrateSettingsFromDb(): Promise<AppSettings | null> {
  try {
    const db = await openDb();
    const record = await new Promise<{ key: string; value: AppSettings } | undefined>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_META, 'readonly');
        const req = tx.objectStore(STORE_META).get('settings');
        req.onsuccess = () => resolve(req.result as { key: string; value: AppSettings } | undefined);
        req.onerror = () => reject(req.error);
      },
    );
    if (!record?.value) return null;
    const merged = { ...DEFAULT_SETTINGS, ...record.value };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return null;
  }
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildSetupLink(settings: AppSettings): string {
  const payload = {
    r: settings.rebrickableApiKey.trim(),
    g: settings.geminiApiKey.trim(),
    s: settings.sheetsWebhookUrl.trim(),
    a: settings.autoSyncOnChange,
    p: settings.includeSpareParts,
    d: settings.darkMode,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  return `${window.location.origin}${window.location.pathname}#setup=${encoded}`;
}

export function consumeSetupLinkFromHash(): Partial<AppSettings> | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#setup=')) return null;
    const encoded = hash.slice('#setup='.length);
    const parsed = JSON.parse(fromBase64Url(encoded)) as {
      r?: string;
      g?: string;
      s?: string;
      a?: boolean;
      p?: boolean;
      d?: boolean;
    };
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    return {
      ...(typeof parsed.r === 'string' ? { rebrickableApiKey: parsed.r } : {}),
      ...(typeof parsed.g === 'string' ? { geminiApiKey: parsed.g } : {}),
      ...(typeof parsed.s === 'string' ? { sheetsWebhookUrl: parsed.s } : {}),
      ...(typeof parsed.a === 'boolean' ? { autoSyncOnChange: parsed.a } : {}),
      ...(typeof parsed.p === 'boolean' ? { includeSpareParts: parsed.p } : {}),
      ...(typeof parsed.d === 'boolean' ? { darkMode: parsed.d } : {}),
    };
  } catch {
    return null;
  }
}

export function loadActiveSetId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SET_KEY);
  } catch {
    return null;
  }
}

export function saveActiveSetId(setNum: string | null): void {
  if (setNum) {
    localStorage.setItem(ACTIVE_SET_KEY, setNum);
  } else {
    localStorage.removeItem(ACTIVE_SET_KEY);
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SETS)) {
        db.createObjectStore(STORE_SETS, { keyPath: 'setNum' });
      }
      if (!db.objectStoreNames.contains(STORE_PARTS)) {
        const partsStore = db.createObjectStore(STORE_PARTS, { keyPath: ['setId', 'id'] });
        partsStore.createIndex('by_set', 'setId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getAllSets(): Promise<LegoSet[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SETS, 'readonly');
      const req = tx.objectStore(STORE_SETS).getAll();
      req.onsuccess = () => {
        const sets = (req.result as LegoSet[]) ?? [];
        sets.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        resolve(sets);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(FALLBACK_SETS_KEY);
      return raw ? (JSON.parse(raw) as LegoSet[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveSet(set: LegoSet): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SETS, 'readwrite');
      tx.objectStore(STORE_SETS).put(set);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = await getAllSets();
    const filtered = existing.filter((s) => s.setNum !== set.setNum);
    localStorage.setItem(FALLBACK_SETS_KEY, JSON.stringify([set, ...filtered]));
  }
}

export function dedupeLegoParts(parts: LegoPart[]): LegoPart[] {
  const deduplicated = new Map<string, LegoPart>();

  for (const part of parts) {
    const key = `${part.partNum.trim().toLowerCase()}__${part.colorName.trim().toLowerCase()}`;
    const existing = deduplicated.get(key);
    if (existing) {
      existing.qtyRequired = Math.max(existing.qtyRequired, part.qtyRequired);
      existing.qtyFound = Math.max(existing.qtyFound, part.qtyFound);
      existing.updatedAt =
        part.updatedAt > existing.updatedAt ? part.updatedAt : existing.updatedAt;
      if (!existing.imageUrl && part.imageUrl) existing.imageUrl = part.imageUrl;
      if (!existing.partUrl && part.partUrl) existing.partUrl = part.partUrl;
      existing.isSpare = existing.isSpare === true && part.isSpare === true;
    } else {
      deduplicated.set(key, { ...part });
    }
  }

  return Array.from(deduplicated.values());
}

export async function getPartsForSet(setId: string): Promise<LegoPart[]> {
  try {
    const db = await openDb();
    const parts = await new Promise<LegoPart[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PARTS, 'readonly');
      const index = tx.objectStore(STORE_PARTS).index('by_set');
      const req = index.getAll(IDBKeyRange.only(setId));
      req.onsuccess = () => resolve(dedupeLegoParts((req.result as LegoPart[]) ?? []));
      req.onerror = () => reject(req.error);
    });
    return parts;
  } catch {
    try {
      const raw = localStorage.getItem(`${FALLBACK_PARTS_KEY}_${setId}`);
      return raw ? dedupeLegoParts(JSON.parse(raw) as LegoPart[]) : [];
    } catch {
      return [];
    }
  }
}

export async function savePartsForSet(setId: string, parts: LegoPart[]): Promise<void> {
  const deduplicatedParts = dedupeLegoParts(parts);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PARTS, 'readwrite');
      const store = tx.objectStore(STORE_PARTS);
      const index = store.index('by_set');
      const cursorReq = index.openKeyCursor(IDBKeyRange.only(setId));

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          cursor.continue();
        } else {
          for (const part of deduplicatedParts) {
            store.put(part);
          }
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(
      `${FALLBACK_PARTS_KEY}_${setId}`,
      JSON.stringify(deduplicatedParts),
    );
  }
}

export async function updatePartInSet(part: LegoPart): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PARTS, 'readwrite');
      tx.objectStore(STORE_PARTS).put(part);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const parts = await getPartsForSet(part.setId);
    const updated = parts.map((p) => (p.id === part.id ? part : p));
    localStorage.setItem(`${FALLBACK_PARTS_KEY}_${part.setId}`, JSON.stringify(updated));
  }
}

export async function deleteSetAndParts(setId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SETS, STORE_PARTS], 'readwrite');
      tx.objectStore(STORE_SETS).delete(setId);

      const partsStore = tx.objectStore(STORE_PARTS);
      const index = partsStore.index('by_set');
      const cursorReq = index.openKeyCursor(IDBKeyRange.only(setId));
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          partsStore.delete(cursor.primaryKey);
          cursor.continue();
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = await getAllSets();
    localStorage.setItem(
      FALLBACK_SETS_KEY,
      JSON.stringify(existing.filter((s) => s.setNum !== setId)),
    );
    localStorage.removeItem(`${FALLBACK_PARTS_KEY}_${setId}`);
  }
}
````

## File: package.json
````json
{
  "name": "lego-parts-list",
  "private": true,
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.6.2",
    "vite": "^6.0.5",
    "vite-plugin-pwa": "^0.21.1"
  }
}
````

## File: src/components/SettingsModal.tsx
````typescript
import { useId, useState, type FormEvent } from 'react';
import { Check, Copy, Eye, EyeOff, Link2, Moon } from 'lucide-react';
import type { AppSettings } from '../types/lego';
import { buildSetupLink } from '../services/storage';
import { ModalDialog } from './ModalDialog';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
}

const APPS_SCRIPT_SNIPPET = `// Full 2-tab LEGO_Inventory_DB script (Sets + Inventory)
// Also saved in your repo at: scripts/google-apps-script/Code.gs
const SETS_SHEET = 'Sets';
const INVENTORY_SHEET = 'Inventory';
const SETS_HEADERS = ['Set_Num','Set_Name','Set_Img_URL','Total_Parts','Found_Parts','Status','Last_Updated'];
const INVENTORY_HEADERS = ['Record_ID','Set_Num','Part_Num','Part_Name','Color_Name','Color_Hex','Part_Img_URL','Qty_Required','Qty_Found','Is_Complete','BrickLink_Part_ID','BrickLink_Color_ID'];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) { sheet.appendRow(headers); sheet.setFrozenRows(1); }
  return sheet;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const setId = (e && e.parameter && e.parameter.setId) || '';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sSheet = ss.getSheetByName(SETS_SHEET);
  const iSheet = ss.getSheetByName(INVENTORY_SHEET);
  const sets = [], inventory = [];
  if (sSheet && sSheet.getLastRow() > 1) {
    sSheet.getDataRange().getValues().slice(1).forEach(function(r) {
      if (!setId || String(r[0]) === String(setId)) {
        sets.push({ Set_Num: String(r[0]), Set_Name: String(r[1]), Set_Img_URL: String(r[2]||''), Total_Parts: Number(r[3]||0), Found_Parts: Number(r[4]||0), Status: String(r[5]||'in_progress'), Last_Updated: String(r[6]||'') });
      }
    });
  }
  if (iSheet && iSheet.getLastRow() > 1) {
    iSheet.getDataRange().getValues().slice(1).forEach(function(r) {
      if (!setId || String(r[1]) === String(setId)) {
        inventory.push({ Record_ID: String(r[0]), Set_Num: String(r[1]), Part_Num: String(r[2]), Part_Name: String(r[3]), Color_Name: String(r[4]), Color_Hex: String(r[5]||'94A3B8'), Part_Img_URL: String(r[6]||''), Qty_Required: Number(r[7]||0), Qty_Found: Number(r[8]||0), Is_Complete: r[9] === true || String(r[9]).toUpperCase() === 'TRUE', BrickLink_Part_ID: String(r[10]||''), BrickLink_Color_ID: String(r[11]||'') });
      }
    });
  }
  return json_({ ok: true, sets: sets, inventory: inventory });
}
function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  const sSheet = getOrCreateSheet_(SETS_SHEET, SETS_HEADERS);
  const iSheet = getOrCreateSheet_(INVENTORY_SHEET, INVENTORY_HEADERS);
  if (payload.action === 'deleteSet' && payload.setNum) {
    const t = String(payload.setNum);
    const sr = sSheet.getDataRange().getValues();
    for (let i = sr.length - 1; i >= 1; i--) { if (String(sr[i][0]) === t) sSheet.deleteRow(i + 1); }
    const ir = iSheet.getDataRange().getValues();
    for (let i = ir.length - 1; i >= 1; i--) { if (String(ir[i][1]) === t) iSheet.deleteRow(i + 1); }
    return json_({ ok: true, message: 'Deleted ' + t + ' from Google Sheets.' });
  }
  if (payload.set && payload.set.Set_Num) {
    const s = payload.set;
    const vals = [s.Set_Num, s.Set_Name, s.Set_Img_URL||'', Number(s.Total_Parts||0), Number(s.Found_Parts||0), s.Status||'in_progress', s.Last_Updated||new Date().toISOString()];
    const rows = sSheet.getDataRange().getValues();
    let idx = -1;
    for (let i = 1; i < rows.length; i++) { if (String(rows[i][0]) === String(s.Set_Num)) { idx = i + 1; break; } }
    if (idx > 0) sSheet.getRange(idx, 1, 1, SETS_HEADERS.length).setValues([vals]); else sSheet.appendRow(vals);
  }
  const items = payload.inventory || [];
  if (items.length > 0) {
    const existing = iSheet.getDataRange().getValues();
    const map = new Map();
    for (let i = 1; i < existing.length; i++) map.set(String(existing[i][0]), i + 1);
    const toAppend = [];
    items.forEach(function(r) {
      const vals = [r.Record_ID, r.Set_Num, r.Part_Num, r.Part_Name, r.Color_Name, r.Color_Hex||'94A3B8', r.Part_Img_URL||'', Number(r.Qty_Required||0), Number(r.Qty_Found||0), Boolean(r.Is_Complete), r.BrickLink_Part_ID||'', r.BrickLink_Color_ID||''];
      const rowNum = map.get(String(r.Record_ID));
      if (rowNum) iSheet.getRange(rowNum, 1, 1, INVENTORY_HEADERS.length).setValues([vals]); else toAppend.push(vals);
    });
    if (toAppend.length > 0) iSheet.getRange(iSheet.getLastRow() + 1, 1, toAppend.length, INVENTORY_HEADERS.length).setValues(toAppend);
  }
  return json_({ ok: true, updated: items.length, message: 'Synced ' + items.length + ' parts to Google Sheets.' });
}`;

export function SettingsModal({ open, onClose, settings, onSave }: SettingsModalProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedSetupLink, setCopiedSetupLink] = useState(false);

  const apiKeyId = useId();
  const geminiKeyId = useId();
  const webhookId = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      rebrickableApiKey: draft.rebrickableApiKey.trim(),
      geminiApiKey: draft.geminiApiKey.trim(),
      sheetsWebhookUrl: draft.sheetsWebhookUrl.trim(),
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Settings & Sync"
      subtitle="Stored locally in your browser. Never sent anywhere except Rebrickable or your Google Sheet."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Rebrickable API Key */}
        <div className="space-y-1.5">
          <label htmlFor={apiKeyId} className="block text-sm font-bold text-stud-dark">
            Rebrickable API Key
          </label>
          <p className="text-xs text-muted-gray">
            Free at{' '}
            <a
              href="https://rebrickable.com/api/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-amber-700 underline"
            >
              rebrickable.com/api
            </a>{' '}
            (Profile &rarr; Settings &rarr; API).
          </p>
          <div className="flex gap-2">
            <input
              id={apiKeyId}
              type={showKey ? 'text' : 'password'}
              value={draft.rebrickableApiKey}
              onChange={(e) => setDraft({ ...draft, rebrickableApiKey: e.target.value })}
              placeholder="Paste your Rebrickable API key"
              className="h-11 flex-1 rounded-xl border border-card-border bg-canvas px-3.5 font-mono text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              className="touch-target flex h-11 w-11 items-center justify-center rounded-xl border border-card-border bg-surface text-muted-gray hover:bg-canvas"
            >
              {showKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Gemini Vision API Key (Optional) */}
        <div className="space-y-1.5">
          <label htmlFor={geminiKeyId} className="block text-sm font-bold text-stud-dark">
            Gemini API Key (Optional — for AI Photo Scan)
          </label>
          <p className="text-xs text-muted-gray">
            Free tier at{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-amber-700 underline"
            >
              aistudio.google.com/apikey
            </a>{' '}
            to recognize parts from camera photos.
          </p>
          <div className="flex gap-2">
            <input
              id={geminiKeyId}
              type={showGeminiKey ? 'text' : 'password'}
              value={draft.geminiApiKey}
              onChange={(e) => setDraft({ ...draft, geminiApiKey: e.target.value })}
              placeholder="Paste your Gemini API key (AIza...)"
              className="h-11 flex-1 rounded-xl border border-card-border bg-canvas px-3.5 font-mono text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
            />
            <button
              type="button"
              onClick={() => setShowGeminiKey((v) => !v)}
              aria-label={showGeminiKey ? 'Hide Gemini API key' : 'Show Gemini API key'}
              className="touch-target flex h-11 w-11 items-center justify-center rounded-xl border border-card-border bg-surface text-muted-gray hover:bg-canvas"
            >
              {showGeminiKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Google Sheets Webhook */}
        <div className="space-y-1.5">
          <label htmlFor={webhookId} className="block text-sm font-bold text-stud-dark">
            Google Apps Script Webhook URL (Optional)
          </label>
          <p className="text-xs text-muted-gray">
            Syncs <code className="rounded bg-canvas px-1">Set_ID, Part_Num, Color, Qty_Required, Qty_Found, Status, Updated_At</code>{' '}
            via POST/GET.
          </p>
          <input
            id={webhookId}
            type="url"
            value={draft.sheetsWebhookUrl}
            onChange={(e) => setDraft({ ...draft, sheetsWebhookUrl: e.target.value })}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="h-11 w-full rounded-xl border border-card-border bg-canvas px-3.5 text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
          />
        </div>

        {/* Preferences */}
        <div className="space-y-2.5 rounded-xl border border-card-border bg-canvas p-3.5">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-medium text-stud-dark">
              <Moon className="h-4 w-4 text-lego-blue" aria-hidden="true" />
              Dark Mode
            </span>
            <input
              type="checkbox"
              checked={draft.darkMode}
              onChange={(e) => setDraft({ ...draft, darkMode: e.target.checked })}
              className="h-5 w-5 rounded accent-lego-blue"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-medium text-stud-dark">
              Include spare parts when fetching from Rebrickable
            </span>
            <input
              type="checkbox"
              checked={draft.includeSpareParts}
              onChange={(e) => setDraft({ ...draft, includeSpareParts: e.target.checked })}
              className="h-5 w-5 rounded accent-amber-500"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-medium text-stud-dark">
              Auto-sync to Google Sheets on part tap (debounced)
            </span>
            <input
              type="checkbox"
              checked={draft.autoSyncOnChange}
              onChange={(e) => setDraft({ ...draft, autoSyncOnChange: e.target.checked })}
              className="h-5 w-5 rounded accent-amber-500"
            />
          </label>
        </div>

        {/* Apps Script Helper */}
        <details className="rounded-xl border border-card-border bg-canvas p-3.5">
          <summary className="cursor-pointer text-sm font-bold text-stud-dark">
            Google Apps Script Template (Code.gs)
          </summary>
          <div className="mt-3 space-y-2">
            <p className="text-xs text-muted-gray">
              In Google Sheets: <strong>Extensions &rarr; Apps Script</strong>, paste this code, and
              click <strong>Deploy &rarr; New deployment &rarr; Web app</strong> (Execute as: Me, Who
              has access: Anyone).
            </p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
                setCopiedScript(true);
                setTimeout(() => setCopiedScript(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stud-dark px-3 py-1.5 text-xs font-semibold text-surface hover:opacity-90"
            >
              {copiedScript ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedScript ? 'Copied Code.gs' : 'Copy Code.gs'}</span>
            </button>
          </div>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-card-border pt-4">
          <button
            type="button"
            onClick={async () => {
              const url = buildSetupLink(draft);
              await navigator.clipboard.writeText(url);
              setCopiedSetupLink(true);
              setTimeout(() => setCopiedSetupLink(false), 2500);
            }}
            className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-lego-blue/30 bg-lego-blue-tint px-3.5 text-xs font-bold text-lego-blue hover:bg-lego-blue/15"
            title="Copy a private link to transfer these keys to your tablet or phone"
          >
            {copiedSetupLink ? (
              <Check className="h-4 w-4 text-baseplate-green" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copiedSetupLink ? 'Copied Setup Link!' : 'Copy Setup Link'}</span>
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="touch-target h-11 rounded-xl border border-card-border px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-brick-blue touch-target h-11 rounded-xl px-5 text-sm font-bold"
            >
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
````

## File: src/App.tsx
````typescript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Boxes, Moon, RotateCcw, Settings, Sun, Wifi, WifiOff, X } from 'lucide-react';
import type { AppSettings, CloudSyncState, LegoPart, LegoSet } from './types/lego';
import {
  consumeSetupLinkFromHash,
  deleteSetAndParts,
  dedupeLegoParts,
  getAllSets,
  getPartsForSet,
  hydrateSettingsFromDb,
  loadActiveSetId,
  loadSettings,
  saveActiveSetId,
  savePartsForSet,
  saveSet,
  saveSettings,
  updatePartInSet,
} from './services/storage';
import { createSampleSet, fetchSetFromRebrickable } from './services/rebrickable';
import { parseCustomPartsFile } from './services/importExport';
import { deleteSetFromSheets, pullFromSheets, pushSetToSheets } from './services/sheetsSync';
import { computeSetProgress, SetDashboard, type SetWithProgress } from './components/SetDashboard';
import { PartsChecklist } from './components/PartsChecklist';
import { ExportMissingModal } from './components/ExportMissingModal';
import { PartZoomModal } from './components/PartZoomModal';
import { ScanPartsModal } from './components/ScanPartsModal';
import { SettingsModal } from './components/SettingsModal';

interface UndoToastState {
  setId: string;
  partId: string;
  prevQty: number;
  label: string;
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [sets, setSets] = useState<LegoSet[]>([]);
  const [partsBySet, setPartsBySet] = useState<Record<string, LegoPart[]>>({});
  const [activeSetId, setActiveSetId] = useState<string | null>(() => loadActiveSetId());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [zoomedPart, setZoomedPart] = useState<LegoPart | null>(null);
  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);
  const [closingToast, setClosingToast] = useState(false);
  const [syncState, setSyncState] = useState<CloudSyncState>('idle');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const autoSyncTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const undoExitTimerRef = useRef<number | null>(null);
  const closingToastRef = useRef(false);
  const pendingSyncSetsRef = useRef<Set<string>>(new Set());
  const autoPulledRef = useRef(false);

  const closeUndoToast = () => {
    if (closingToastRef.current) return;
    closingToastRef.current = true;
    setClosingToast(true);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    undoExitTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
      setClosingToast(false);
      closingToastRef.current = false;
      undoExitTimerRef.current = null;
    }, 200);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  // Hydrate settings (setup link / IndexedDB backup) & sets/parts on mount
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const fromHash = consumeSetupLinkFromHash();
      if (fromHash) {
        const merged = { ...loadSettings(), ...fromHash };
        saveSettings(merged);
        if (!cancelled) {
          setSettings(merged);
          setSyncMessage('Settings imported from setup link and saved locally.');
        }
      } else {
        const current = loadSettings();
        if (!current.rebrickableApiKey && !current.geminiApiKey && !current.sheetsWebhookUrl) {
          const fromDb = await hydrateSettingsFromDb();
          if (fromDb && !cancelled) {
            setSettings(fromDb);
          }
        }
      }

      const loadedSets = await getAllSets();
      const loadedParts: Record<string, LegoPart[]> = {};
      await Promise.all(
        loadedSets.map(async (s) => {
          loadedParts[s.setNum] = await getPartsForSet(s.setNum);
        }),
      );
      if (cancelled) return;
      setSets(loadedSets);
      setPartsBySet(loadedParts);
      if (activeSetId && !loadedSets.some((s) => s.setNum === activeSetId)) {
        setActiveSetId(null);
        saveActiveSetId(null);
      }
      setHydrated(true);

      // Auto-pull from Google Sheets on startup when online & configured
      const activeSettings = loadSettings();
      if (
        !autoPulledRef.current &&
        navigator.onLine &&
        activeSettings.sheetsWebhookUrl.trim() &&
        pendingSyncSetsRef.current.size === 0
      ) {
        autoPulledRef.current = true;
        try {
          const { sets: remoteSets, inventory } = await pullFromSheets(
            activeSettings.sheetsWebhookUrl,
          );
          if (cancelled || remoteSets.length === 0) return;

          const now = new Date().toISOString();
          const invBySet = new Map<string, LegoPart[]>();
          for (const row of inventory) {
            const list = invBySet.get(row.Set_Num) ?? [];
            list.push({
              id: row.Record_ID || `${row.Part_Num}__${row.Color_Name}`,
              setId: row.Set_Num,
              partNum: row.Part_Num,
              name: row.Part_Name,
              colorId: list.length + 1,
              colorName: row.Color_Name,
              colorRgb: row.Color_Hex || '94A3B8',
              qtyRequired: row.Qty_Required,
              qtyFound: Math.max(0, Math.min(row.Qty_Required, row.Qty_Found)),
              imageUrl: row.Part_Img_URL || null,
              brickLinkPartId: row.BrickLink_Part_ID || undefined,
              brickLinkColorId: row.BrickLink_Color_ID || undefined,
              updatedAt: now,
            });
            invBySet.set(row.Set_Num, list);
          }
          for (const [setId, rows] of invBySet.entries()) {
            invBySet.set(setId, dedupeLegoParts(rows));
          }

          const mergedSets = [...loadedSets];
          const mergedParts = { ...loadedParts };
          let anyChanged = false;

          for (const rs of remoteSets) {
            const localIdx = mergedSets.findIndex((s) => s.setNum === rs.Set_Num);
            const localSet = localIdx >= 0 ? mergedSets[localIdx] : null;
            const remoteRows = invBySet.get(rs.Set_Num) ?? [];

            if (!localSet) {
              const restoredSet: LegoSet = {
                setNum: rs.Set_Num,
                name: rs.Set_Name,
                numParts: rs.Total_Parts,
                imageUrl: rs.Set_Img_URL || null,
                source: 'cloud',
                createdAt: rs.Last_Updated || now,
                updatedAt: rs.Last_Updated || now,
                lastSyncedAt: now,
              };
              await saveSet(restoredSet);
              if (remoteRows.length > 0) {
                await savePartsForSet(rs.Set_Num, remoteRows);
                mergedParts[rs.Set_Num] = remoteRows;
              }
              mergedSets.unshift(restoredSet);
              anyChanged = true;
            } else if (rs.Last_Updated && rs.Last_Updated > localSet.updatedAt && remoteRows.length > 0) {
              const remoteMap = new Map<string, number>();
              for (const r of remoteRows) {
                remoteMap.set(`${r.partNum}__${r.colorName}`, r.qtyFound);
              }
              const currentParts = mergedParts[rs.Set_Num] ?? [];
              const updatedParts = currentParts.map((p) => {
                const rf = remoteMap.get(`${p.partNum}__${p.colorName}`);
                if (rf !== undefined) {
                  return { ...p, qtyFound: Math.max(0, Math.min(p.qtyRequired, rf)), updatedAt: now };
                }
                return p;
              });
              const updatedSet = { ...localSet, updatedAt: rs.Last_Updated, lastSyncedAt: now };
              await saveSet(updatedSet);
              await savePartsForSet(rs.Set_Num, updatedParts);
              mergedSets[localIdx] = updatedSet;
              mergedParts[rs.Set_Num] = updatedParts;
              anyChanged = true;
            }
          }

          if (!cancelled && anyChanged) {
            setSets(mergedSets);
            setPartsBySet(mergedParts);
            setSyncState('synced');
            setSyncMessage('Auto-synced latest progress from Google Sheets.');
          }
        } catch {
          // Silent background auto-pull failure so offline/startup stays smooth
        }
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [activeSetId]);

  const handlePushToSheets = useCallback(
    async (targetSetId: string, overrideSet?: LegoSet, overrideParts?: LegoPart[]) => {
      const targetSet = overrideSet ?? sets.find((s) => s.setNum === targetSetId);
      const parts = overrideParts ?? partsBySet[targetSetId] ?? [];
      if (!targetSet) return;

      if (!navigator.onLine) {
        pendingSyncSetsRef.current.add(targetSetId);
        setSyncState('saved_local');
        setSyncMessage('Offline — saved locally and queued for cloud sync.');
        return;
      }

      setSyncState('syncing');
      try {
        const res = await pushSetToSheets(settings.sheetsWebhookUrl, targetSet, parts);
        pendingSyncSetsRef.current.delete(targetSetId);
        setSyncState('synced');
        setSyncMessage(res.message);
      } catch (err) {
        pendingSyncSetsRef.current.add(targetSetId);
        setSyncState('error');
        setSyncMessage(err instanceof Error ? err.message : 'Failed to sync to Google Sheets.');
      }
    },
    [sets, partsBySet, settings.sheetsWebhookUrl],
  );

  // Track online/offline status & flush queued offline syncs when reconnecting
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      if (settings.sheetsWebhookUrl.trim() && pendingSyncSetsRef.current.size > 0) {
        const queued = Array.from(pendingSyncSetsRef.current);
        for (const setId of queued) {
          void handlePushToSheets(setId);
        }
      }
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [handlePushToSheets, settings.sheetsWebhookUrl]);

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleOpenSet = (setNum: string) => {
    setActiveSetId(setNum);
    saveActiveSetId(setNum);
    setSyncMessage(null);
    setSyncState('idle');
  };

  const handleBackToSets = () => {
    setActiveSetId(null);
    saveActiveSetId(null);
    setSyncMessage(null);
    setSyncState('idle');
  };

  const upsertSetWithParts = async (set: LegoSet, parts: LegoPart[]) => {
    const deduplicatedParts = dedupeLegoParts(parts);
    await saveSet(set);
    await savePartsForSet(set.setNum, deduplicatedParts);
    setSets((prev) => [set, ...prev.filter((s) => s.setNum !== set.setNum)]);
    setPartsBySet((prev) => ({ ...prev, [set.setNum]: deduplicatedParts }));
    handleOpenSet(set.setNum);
  };

  const handleAddSetByNumber = async (rawSetNum: string) => {
    const { set, parts } = await fetchSetFromRebrickable(
      rawSetNum,
      settings.rebrickableApiKey,
      settings.includeSpareParts,
    );
    await upsertSetWithParts(set, parts);
  };

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const { set, parts } = parseCustomPartsFile(file.name, text);
    await upsertSetWithParts(set, parts);
  };

  const handleLoadSampleSet = async () => {
    const { set, parts } = createSampleSet();
    await upsertSetWithParts(set, parts);
  };

  const handleDeleteSet = async (setNum: string, deleteFromCloud = false) => {
    await deleteSetAndParts(setNum);
    setSets((prev) => prev.filter((s) => s.setNum !== setNum));
    setPartsBySet((prev) => {
      const next = { ...prev };
      delete next[setNum];
      return next;
    });
    if (activeSetId === setNum) {
      handleBackToSets();
    }
    if (deleteFromCloud && settings.sheetsWebhookUrl.trim()) {
      try {
        await deleteSetFromSheets(settings.sheetsWebhookUrl, setNum);
      } catch {
        // Local deletion already succeeded; cloud delete failure is non-blocking
      }
    }
  };

  const handlePullSetFromSheets = useCallback(
    async (targetSetId: string) => {
      setSyncState('syncing');
      try {
        const { inventory } = await pullFromSheets(settings.sheetsWebhookUrl, targetSetId);
        if (inventory.length === 0) {
          setSyncState('idle');
          setSyncMessage('No saved rows found in Google Sheets for this set.');
          return;
        }
        const remoteMap = new Map<string, number>();
        for (const r of inventory) {
          remoteMap.set(`${r.Part_Num}__${r.Color_Name}`, r.Qty_Found);
        }

        const currentParts = partsBySet[targetSetId] ?? [];
        const now = new Date().toISOString();
        let updatedCount = 0;

        const nextParts = currentParts.map((p) => {
          const remoteFound = remoteMap.get(`${p.partNum}__${p.colorName}`);
          if (remoteFound !== undefined && Number.isFinite(remoteFound)) {
            const clamped = Math.max(0, Math.min(p.qtyRequired, remoteFound));
            if (clamped !== p.qtyFound) {
              updatedCount++;
              return { ...p, qtyFound: clamped, updatedAt: now };
            }
          }
          return p;
        });

        await savePartsForSet(targetSetId, nextParts);
        setPartsBySet((prev) => ({ ...prev, [targetSetId]: nextParts }));
        setSyncState('synced');
        setSyncMessage(`Pulled progress from Google Sheets (${updatedCount} parts updated).`);
      } catch (err) {
        setSyncState('error');
        setSyncMessage(err instanceof Error ? err.message : 'Failed to pull from Google Sheets.');
      }
    },
    [partsBySet, settings.sheetsWebhookUrl],
  );

  const handlePullAllFromCloud = useCallback(async () => {
    const { sets: remoteSets, inventory } = await pullFromSheets(settings.sheetsWebhookUrl);
    if (remoteSets.length === 0) {
      throw new Error('No sets found in your Google Sheet yet.');
    }

    const now = new Date().toISOString();
    const invBySet = new Map<string, LegoPart[]>();
    for (const row of inventory) {
      const list = invBySet.get(row.Set_Num) ?? [];
      list.push({
        id: row.Record_ID || `${row.Part_Num}__${row.Color_Name}`,
        setId: row.Set_Num,
        partNum: row.Part_Num,
        name: row.Part_Name,
        colorId: list.length + 1,
        colorName: row.Color_Name,
        colorRgb: row.Color_Hex || '94A3B8',
        qtyRequired: row.Qty_Required,
        qtyFound: Math.max(0, Math.min(row.Qty_Required, row.Qty_Found)),
        imageUrl: row.Part_Img_URL || null,
        brickLinkPartId: row.BrickLink_Part_ID || undefined,
        brickLinkColorId: row.BrickLink_Color_ID || undefined,
        updatedAt: now,
      });
      invBySet.set(row.Set_Num, list);
    }
    for (const [setId, rows] of invBySet.entries()) {
      invBySet.set(setId, dedupeLegoParts(rows));
    }

    const nextSets: LegoSet[] = [...sets];
    const nextPartsBySet: Record<string, LegoPart[]> = { ...partsBySet };

    for (const rs of remoteSets) {
      const restoredSet: LegoSet = {
        setNum: rs.Set_Num,
        name: rs.Set_Name,
        numParts: rs.Total_Parts,
        imageUrl: rs.Set_Img_URL || null,
        source: 'cloud',
        createdAt: rs.Last_Updated || now,
        updatedAt: rs.Last_Updated || now,
        lastSyncedAt: now,
      };
      const restoredParts = invBySet.get(rs.Set_Num) ?? [];
      await saveSet(restoredSet);
      if (restoredParts.length > 0) {
        await savePartsForSet(rs.Set_Num, restoredParts);
        nextPartsBySet[rs.Set_Num] = restoredParts;
      }
      const existingIdx = nextSets.findIndex((s) => s.setNum === rs.Set_Num);
      if (existingIdx >= 0) {
        nextSets[existingIdx] = restoredSet;
      } else {
        nextSets.unshift(restoredSet);
      }
    }

    setSets(nextSets);
    setPartsBySet(nextPartsBySet);
  }, [partsBySet, sets, settings.sheetsWebhookUrl]);

  const applyPartQtyChange = (
    targetSetId: string,
    partId: string,
    nextQty: number,
    showUndo: boolean,
  ) => {
    const currentParts = partsBySet[targetSetId] ?? [];
    const now = new Date().toISOString();

    let prevQty = 0;
    let updatedPart: LegoPart | null = null;
    const nextParts = currentParts.map((p) => {
      if (p.id !== partId) return p;
      prevQty = p.qtyFound;
      const clamped = Math.max(0, Math.min(p.qtyRequired, nextQty));
      updatedPart = { ...p, qtyFound: clamped, updatedAt: now };
      return updatedPart;
    });

    if (!updatedPart) return;
    const finalPart = updatedPart as LegoPart;
    if (finalPart.qtyFound === prevQty) return;

    setPartsBySet((prev) => ({ ...prev, [targetSetId]: nextParts }));
    void updatePartInSet(finalPart);

    if (showUndo) {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
      if (undoExitTimerRef.current) {
        window.clearTimeout(undoExitTimerRef.current);
        undoExitTimerRef.current = null;
      }
      closingToastRef.current = false;
      setClosingToast(false);
      setUndoToast({
        setId: targetSetId,
        partId,
        prevQty,
        label: `${finalPart.partNum} • ${finalPart.colorName} (${finalPart.qtyFound}/${finalPart.qtyRequired})`,
      });
      undoTimerRef.current = window.setTimeout(() => {
        closeUndoToast();
      }, 5000);
    }

    const targetSet = sets.find((s) => s.setNum === targetSetId);
    let updatedSet: LegoSet | undefined;
    if (targetSet) {
      updatedSet = { ...targetSet, updatedAt: now };
      setSets((prev) => prev.map((s) => (s.setNum === targetSetId ? updatedSet! : s)));
      void saveSet(updatedSet);
    }

    if (settings.sheetsWebhookUrl.trim()) {
      setSyncState('saved_local');
      pendingSyncSetsRef.current.add(targetSetId);

      // Debounced auto-sync (3 seconds after last tap)
      if (settings.autoSyncOnChange && isOnline) {
        if (autoSyncTimerRef.current) {
          window.clearTimeout(autoSyncTimerRef.current);
        }
        const setIdSnapshot = targetSetId;
        const setSnapshot = updatedSet;
        autoSyncTimerRef.current = window.setTimeout(() => {
          void handlePushToSheets(setIdSnapshot, setSnapshot, nextParts);
        }, 3000);
      }
    }
  };

  const handleChangePartQty = (partId: string, nextQty: number) => {
    if (!activeSetId) return;
    applyPartQtyChange(activeSetId, partId, nextQty, true);
  };

  const handleBatchIncrementParts = (updates: Array<{ partId: string; addQty: number }>) => {
    if (!activeSetId || updates.length === 0) return;
    const currentParts = partsBySet[activeSetId] ?? [];
    const addMap = new Map<string, number>();
    for (const u of updates) {
      addMap.set(u.partId, (addMap.get(u.partId) ?? 0) + u.addQty);
    }

    const now = new Date().toISOString();
    const nextParts = currentParts.map((p) => {
      const add = addMap.get(p.id);
      if (!add) return p;
      const clamped = Math.max(0, Math.min(p.qtyRequired, p.qtyFound + add));
      return { ...p, qtyFound: clamped, updatedAt: now };
    });

    setPartsBySet((prev) => ({ ...prev, [activeSetId]: nextParts }));
    void savePartsForSet(activeSetId, nextParts);

    const targetSet = sets.find((s) => s.setNum === activeSetId);
    let updatedSet: LegoSet | undefined;
    if (targetSet) {
      updatedSet = { ...targetSet, updatedAt: now };
      setSets((prev) => prev.map((s) => (s.setNum === activeSetId ? updatedSet! : s)));
      void saveSet(updatedSet);
    }

    if (settings.sheetsWebhookUrl.trim()) {
      setSyncState('saved_local');
      pendingSyncSetsRef.current.add(activeSetId);
      if (settings.autoSyncOnChange && isOnline) {
        void handlePushToSheets(activeSetId, updatedSet, nextParts);
      }
    }
  };

  const handleBatchCompleteParts = (partIds: string[]) => {
    if (!activeSetId || partIds.length === 0) return;
    const targetSetId = activeSetId;
    const selectedIds = new Set(partIds);
    const now = new Date().toISOString();
    const currentParts = partsBySet[targetSetId] ?? [];
    const nextParts = currentParts.map((part) =>
      selectedIds.has(part.id)
        ? { ...part, qtyFound: part.qtyRequired, updatedAt: now }
        : part,
    );

    setPartsBySet((prev) => ({ ...prev, [targetSetId]: nextParts }));
    void savePartsForSet(targetSetId, nextParts);

    const targetSet = sets.find((set) => set.setNum === targetSetId);
    let updatedSet: LegoSet | undefined;
    if (targetSet) {
      updatedSet = { ...targetSet, updatedAt: now };
      setSets((prev) => prev.map((set) => (set.setNum === targetSetId ? updatedSet! : set)));
      void saveSet(updatedSet);
    }

    if (settings.sheetsWebhookUrl.trim()) {
      setSyncState('saved_local');
      pendingSyncSetsRef.current.add(targetSetId);
      if (settings.autoSyncOnChange && isOnline) {
        if (autoSyncTimerRef.current) {
          window.clearTimeout(autoSyncTimerRef.current);
        }
        const setSnapshot = updatedSet;
        autoSyncTimerRef.current = window.setTimeout(() => {
          void handlePushToSheets(targetSetId, setSnapshot, nextParts);
        }, 3000);
      }
    }
  };

  const setsWithProgress: SetWithProgress[] = useMemo(
    () =>
      sets.map((set) => {
        const parts = partsBySet[set.setNum] ?? [];
        const { totalRequired, totalFound } = computeSetProgress(parts);
        return {
          set,
          totalRequired: totalRequired || set.numParts,
          totalFound,
        };
      }),
    [sets, partsBySet],
  );

  const activeSet = useMemo(
    () => sets.find((s) => s.setNum === activeSetId) ?? null,
    [sets, activeSetId],
  );

  const activeParts = useMemo(
    () => (activeSetId ? partsBySet[activeSetId] ?? [] : []),
    [partsBySet, activeSetId],
  );

  return (
    <div className="bg-baseplate-studs flex min-h-[100dvh] flex-col">
      {/* Top App Bar — Official LEGO Manual Header with 4px LEGO Yellow accent stripe */}
      <header className="sticky top-0 z-20 border-b border-card-border border-t-4 border-t-lego-yellow bg-surface text-stud-dark shadow-xs">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={handleBackToSets}
            className="flex items-center gap-3 text-left focus-visible:rounded-lg transition-transform duration-150 active:scale-[0.96]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lego-yellow text-stud-dark shadow-xs">
              <Boxes className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-stud-dark sm:text-xl">
                  ROG Bricks
                </h1>
                <span className="rounded-md border border-card-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted-gray">
                  v{__APP_VERSION__}
                </span>
              </div>
              <p className="text-xs font-medium text-muted-gray">LEGO Parts Checklist</p>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isOnline
                  ? 'border-baseplate-green/25 bg-baseplate-green/10 text-baseplate-green'
                  : 'border-lego-yellow-dark/40 bg-lego-yellow/25 text-stud-dark'
              }`}
            >
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
            </span>

            <button
              type="button"
              onClick={() => handleSaveSettings({ ...settings, darkMode: !settings.darkMode })}
              aria-label={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={settings.darkMode}
              className={`touch-target flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-150 active:scale-[0.96] ${
                settings.darkMode
                  ? 'border-lego-blue/30 bg-lego-blue-tint text-lego-yellow'
                  : 'border-card-border bg-canvas text-stud-dark hover:bg-slate-200/70'
              }`}
            >
              {settings.darkMode ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-canvas px-3.5 text-sm font-semibold text-stud-dark transition-transform duration-150 hover:bg-slate-200/70 active:scale-[0.96]"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <div
          key={activeSet ? activeSet.setNum : 'dashboard'}
          className="ios-view-enter"
        >
          {!hydrated ? (
            <div className="mx-auto max-w-6xl py-16 text-center text-sm font-medium text-muted-gray">
              Loading local inventory...
            </div>
          ) : activeSet ? (
            <PartsChecklist
            set={activeSet}
            parts={activeParts}
            moveCompletedToBottom={settings.hideCompletedToBottom}
            onToggleMoveCompleted={(val) =>
              handleSaveSettings({ ...settings, hideCompletedToBottom: val })
            }
            onChangePartQty={handleChangePartQty}
            onBatchCompleteParts={handleBatchCompleteParts}
            onZoomPart={(part) => setZoomedPart(part)}
            onBackToSets={handleBackToSets}
            onOpenExportModal={() => setExportOpen(true)}
            onOpenScanModal={() => setScanOpen(true)}
            hasWebhook={Boolean(settings.sheetsWebhookUrl.trim())}
            syncState={syncState}
            onPushToSheets={() => handlePushToSheets(activeSet.setNum)}
            onPullFromSheets={() => handlePullSetFromSheets(activeSet.setNum)}
            syncMessage={syncMessage}
            />
          ) : (
            <SetDashboard
              sets={setsWithProgress}
              onAddSetByNumber={handleAddSetByNumber}
              onImportFile={handleImportFile}
              onLoadSampleSet={handleLoadSampleSet}
              onPullAllFromCloud={handlePullAllFromCloud}
              onOpenSet={handleOpenSet}
              onDeleteSet={handleDeleteSet}
              hasApiKey={Boolean(settings.rebrickableApiKey.trim())}
              hasWebhook={Boolean(settings.sheetsWebhookUrl.trim())}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <SettingsModal
        key={settingsOpen ? 'open' : 'closed'}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />

      <ExportMissingModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        set={activeSet}
        parts={activeParts}
      />

      <PartZoomModal part={zoomedPart} onClose={() => setZoomedPart(null)} />

      {/* 5-Second Floating Undo Toast */}
      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className={`${closingToast ? 'ios-toast-down' : 'ios-toast-up'} fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-card-border bg-surface px-4 py-2.5 text-sm font-semibold text-stud-dark shadow-xl`}
        >
          <span className="truncate max-w-[55dvw]">{undoToast.label}</span>
          <button
            type="button"
            onClick={() => {
              applyPartQtyChange(undoToast.setId, undoToast.partId, undoToast.prevQty, false);
              closeUndoToast();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-lego-yellow px-3 py-1.5 text-xs font-extrabold text-stud-dark hover:bg-lego-yellow/90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closeUndoToast();
            }}
            aria-label="Dismiss undo notification"
            className="rounded-lg p-1 text-muted-gray hover:bg-canvas hover:text-stud-dark"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {activeSet && (
        <ScanPartsModal
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          setNum={activeSet.setNum}
          parts={activeParts}
          geminiApiKey={settings.geminiApiKey}
          onOpenSettings={() => setSettingsOpen(true)}
          onConfirmMatches={handleBatchIncrementParts}
        />
      )}
    </div>
  );
}
````
