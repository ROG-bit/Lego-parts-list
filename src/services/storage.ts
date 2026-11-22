import type { AppSettings, LegoPart, LegoSet } from '../types/lego';

const SETTINGS_KEY = 'lego_parts_settings_v1';
const ACTIVE_SET_KEY = 'lego_parts_active_set_v1';
const FALLBACK_SETS_KEY = 'lego_parts_sets_fallback_v1';
const FALLBACK_PARTS_KEY = 'lego_parts_parts_fallback_v1';

const DB_NAME = 'lego_parts_db';
const DB_VERSION = 1;
const STORE_SETS = 'sets';
const STORE_PARTS = 'parts';

export const DEFAULT_SETTINGS: AppSettings = {
  rebrickableApiKey: '',
  geminiApiKey: '',
  sheetsWebhookUrl: '',
  autoSyncOnChange: false,
  hideCompletedToBottom: true,
  includeSpareParts: false,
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

export async function getPartsForSet(setId: string): Promise<LegoPart[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PARTS, 'readonly');
      const index = tx.objectStore(STORE_PARTS).index('by_set');
      const req = index.getAll(IDBKeyRange.only(setId));
      req.onsuccess = () => resolve((req.result as LegoPart[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`${FALLBACK_PARTS_KEY}_${setId}`);
      return raw ? (JSON.parse(raw) as LegoPart[]) : [];
    } catch {
      return [];
    }
  }
}

export async function savePartsForSet(setId: string, parts: LegoPart[]): Promise<void> {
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
          for (const part of parts) {
            store.put(part);
          }
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(`${FALLBACK_PARTS_KEY}_${setId}`, JSON.stringify(parts));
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
