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