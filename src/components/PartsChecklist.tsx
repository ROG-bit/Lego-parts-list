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
