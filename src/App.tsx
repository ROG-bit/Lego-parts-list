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
import {
  createSampleSet,
  fetchSetFromRebrickable,
  searchSetsOnRebrickable,
} from './services/rebrickable';
import { parseCustomPartsFile } from './services/importExport';
import { deleteSetFromSheets, pullFromSheets, pushSetToSheets } from './services/sheetsSync';
import { computeSetProgress, SetDashboard, type SetWithProgress } from './components/SetDashboard';
import { PartsChecklist } from './components/PartsChecklist';
import { ExportMissingModal } from './components/ExportMissingModal';
import { PartZoomModal } from './components/PartZoomModal';
import { ScanPartsModal } from './components/ScanPartsModal';
import { SettingsModal } from './components/SettingsModal';
import { RefreshInventoryModal } from './components/RefreshInventoryModal';

interface UndoToastState {
  setId: string;
  partId: string;
  prevQty: number;
  label: string;
}

interface RefreshCandidate {
  currentSet: LegoSet;
  currentParts: LegoPart[];
  refreshedSet: LegoSet;
  refreshedParts: LegoPart[];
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
  const [refreshCandidate, setRefreshCandidate] = useState<RefreshCandidate | null>(null);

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

  const persistSetWithParts = async (set: LegoSet, parts: LegoPart[]) => {
    const deduplicatedParts = dedupeLegoParts(parts);
    await saveSet(set);
    await savePartsForSet(set.setNum, deduplicatedParts);
    setSets((prev) => [set, ...prev.filter((s) => s.setNum !== set.setNum)]);
    setPartsBySet((prev) => ({ ...prev, [set.setNum]: deduplicatedParts }));
    handleOpenSet(set.setNum);
  };

  const stageOrPersistSetWithParts = async (set: LegoSet, parts: LegoPart[]) => {
    const deduplicatedParts = dedupeLegoParts(parts);
    const currentSet = sets.find((savedSet) => savedSet.setNum === set.setNum);
    if (currentSet) {
      setRefreshCandidate({
        currentSet,
        currentParts: partsBySet[currentSet.setNum] ?? [],
        refreshedSet: set,
        refreshedParts: deduplicatedParts,
      });
      return;
    }

    await persistSetWithParts(set, deduplicatedParts);
  };

  const handleConfirmInventoryRefresh = async (parts: LegoPart[]) => {
    if (!refreshCandidate) return;
    const { currentSet, refreshedSet } = refreshCandidate;
    const updatedSet: LegoSet = {
      ...refreshedSet,
      createdAt: currentSet.createdAt,
      updatedAt: new Date().toISOString(),
    };
    const refreshedParts = parts.map((part) => ({
      ...part,
      setId: updatedSet.setNum,
    }));

    await saveSet(updatedSet);
    await savePartsForSet(updatedSet.setNum, refreshedParts);
    setSets((prev) => [updatedSet, ...prev.filter((savedSet) => savedSet.setNum !== updatedSet.setNum)]);
    setPartsBySet((prev) => ({ ...prev, [updatedSet.setNum]: refreshedParts }));
    setRefreshCandidate(null);
    handleOpenSet(updatedSet.setNum);
  };

  const handleAddSetByNumber = async (rawSetNum: string) => {
    const { set, parts } = await fetchSetFromRebrickable(
      rawSetNum,
      settings.rebrickableApiKey,
      settings.includeSpareParts,
    );
    await stageOrPersistSetWithParts(set, parts);
  };

  const handleSearchSets = useCallback(
    (query: string) => searchSetsOnRebrickable(query, settings.rebrickableApiKey),
    [settings.rebrickableApiKey],
  );

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const { set, parts } = parseCustomPartsFile(file.name, text);
    await stageOrPersistSetWithParts(set, parts);
  };

  const handleLoadSampleSet = async () => {
    const { set, parts } = createSampleSet();
    await stageOrPersistSetWithParts(set, parts);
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
              onRefreshSet={handleAddSetByNumber}
              onSearchSets={handleSearchSets}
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

      {refreshCandidate && (
        <RefreshInventoryModal
          open
          currentParts={refreshCandidate.currentParts}
          refreshedSet={refreshCandidate.refreshedSet}
          refreshedParts={refreshCandidate.refreshedParts}
          onClose={() => setRefreshCandidate(null)}
          onConfirm={handleConfirmInventoryRefresh}
        />
      )}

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
