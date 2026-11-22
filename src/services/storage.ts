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
