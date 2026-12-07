# Product Ideas

These ideas extend the current set checklist, per-set missing-parts exports, AI photo scan, and optional Google Sheets sync. The separate loose-parts inventory is already covered by [Roadmap.md](./Roadmap.md), so it is not repeated here.

## Implemented: refresh a set without losing checklist progress

Saved numeric set IDs have an explicit **Refresh inventory** action. Re-importing a set with the same set ID also opens the review. The previous inventory remains untouched until the user applies the refresh.

- Match by part number and color ID first; use part number and color name only as a unique fallback for imported inventories.
- Preserve found quantities on matched rows, clamped to the refreshed required quantity.
- Start added rows at zero found.
- Review added, removed, and required-quantity changes before saving.

**Why it helps:** Corrects outdated or incomplete inventories without making users check off the whole set again or silently discarding their progress.

## 1. Track purchases across multiple sets

Add a purchase-list view for selected sets, built from their current missing quantities. The existing exports cover one set at a time; this view would combine compatible lots while retaining which sets need each part.

- Group rows only when the catalog identity matches: BrickLink part and color IDs when available, otherwise the app's part and color IDs.
- Show total quantity needed and a per-set breakdown.
- Let users mark quantities as ordered and received; ordering a part must not mark it found.
- On receipt, let users explicitly apply received quantities to a set checklist.
- Export the selected purchase list as CSV or BrickLink XML.

**Why it helps:** Avoids preparing separate orders for several sets and makes it clear what is still missing, already ordered, or physically received.

## 2. Review one scan session made from multiple photos

Allow users to add several photos to one AI scan session, then review the combined proposals before changing checklist quantities.

- Keep each photo visible in the session so users can compare proposals with the source image.
- Group proposals by part and color, but flag possible duplicate sightings across photos rather than automatically counting them twice.
- Cap confirmed counts at the remaining required quantity.
- Apply changes only after the user confirms the reviewed session.

**Why it helps:** A large pile may not fit clearly in one photo. This extends the existing photo scan without trusting AI results as final counts.

## 3. Record substitutions without changing the official inventory

Let a user mark a missing part as **will substitute** and record the replacement part or a short note. Keep the original required part and its found count unchanged.

- Keep substitutions distinct from “found” so official completion remains truthful.
- Exclude accepted substitutions from a purchase list, but allow users to include them again.
- Show the original part and replacement together on the checklist and in exports.

**Why it helps:** Builders can finish a model with an acceptable replacement without losing track of what the official set inventory actually requires.

## 4. Resolve cloud conflicts before overwriting progress

When local progress differs from Google Sheets, show the conflicting set and part counts and let the user choose which values to keep. Do not silently treat an entire set as newer based only on its set-level timestamp.

- Identify rows with a stable part-and-color key across devices.
- Preview local and remote found quantities before applying a pull or push.
- Preserve the chosen result in both local storage and the sheet.
- Report failed or incomplete syncs without showing a success state.

**Why it helps:** Prevents one device's stale copy from silently replacing checklist changes made on another device.

## Suggested order

1. Cross-set purchase list and order status.
2. Explicit cloud-conflict resolution.
3. Multi-photo scan review.
4. Substitution tracking.
