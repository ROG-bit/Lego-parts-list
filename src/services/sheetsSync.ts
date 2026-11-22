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
