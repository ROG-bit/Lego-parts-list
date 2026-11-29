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

export interface RebrickableSetSearchResult {
  setNum: string;
  name: string;
  year: number;
  numParts: number;
  imageUrl: string | null;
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
