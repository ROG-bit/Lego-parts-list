import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Boxes,
  CloudDownload,
  Download,
  FileUp,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { LegoPart, LegoSet, RebrickableSetSearchResult } from '../types/lego';
import { isLikelySetNumber } from '../services/rebrickable';

export interface SetWithProgress {
  set: LegoSet;
  totalRequired: number;
  totalFound: number;
}

interface SetDashboardProps {
  sets: SetWithProgress[];
  onAddSetByNumber: (setNum: string) => Promise<void>;
  onRefreshSet: (setNum: string) => Promise<void>;
  onSearchSets: (query: string) => Promise<RebrickableSetSearchResult[]>;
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
  onRefreshSet,
  onSearchSets,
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
  const [searchResults, setSearchResults] = useState<RebrickableSetSearchResult[]>([]);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [addingSetNum, setAddingSetNum] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [alsoDeleteCloud, setAlsoDeleteCloud] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const setInputId = useId();
  const hintId = useId();

  useEffect(() => {
    const query = setInput.trim();
    if (query.length < 2 || isLikelySetNumber(query)) {
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      setSearching(true);
      void onSearchSets(query)
        .then((results) => {
          if (cancelled) return;
          setSearchResults(results);
          setSearchedQuery(query);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          setSearchResults([]);
          setError(err instanceof Error ? err.message : 'Failed to search for sets.');
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [onSearchSets, setInput]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const query = setInput.trim();
    if (!query) return;
    setError(null);
    setLoading(true);
    try {
      if (isLikelySetNumber(query)) {
        setSearchResults([]);
        setSearchedQuery('');
        try {
          await onAddSetByNumber(query);
          setSetInput('');
        } catch (err) {
          const isNotFound =
            err instanceof Error && (/\b404\b/i.test(err.message) || /not found/i.test(err.message));
          if (!isNotFound) throw err;

          await showSearchResults(query);
        }
      } else if (searchedQuery === query) {
        await handleSearchResults(query, searchResults);
      } else {
        await showSearchResults(query);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load set.');
    } finally {
      setLoading(false);
    }
  };

  const showSearchResults = async (query: string) => {
    const results = await onSearchSets(query);
    setSearchedQuery(query);
    await handleSearchResults(query, results);
  };

  const handleSearchResults = async (
    query: string,
    results: RebrickableSetSearchResult[],
  ) => {
    if (results.length === 0) {
      setError(`No LEGO sets found matching "${query}". Try a different keyword or set number.`);
    } else if (results.length === 1) {
      await onAddSetByNumber(results[0].setNum);
      setSetInput('');
    } else {
      setSearchResults(results);
    }
  };

  const handleAddSearchResult = async (result: RebrickableSetSearchResult) => {
    setError(null);
    setLoading(true);
    setAddingSetNum(result.setNum);
    try {
      await onAddSetByNumber(result.setNum);
      setSearchResults([]);
      setSearchedQuery('');
      setSetInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load set.');
    } finally {
      setAddingSetNum(null);
      setLoading(false);
    }
  };

  const handleRefreshSet = async (setNum: string) => {
    setError(null);
    setLoading(true);
    setAddingSetNum(setNum);
    try {
      await onRefreshSet(setNum);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh set inventory.');
    } finally {
      setAddingSetNum(null);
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
                Add LEGO Set by Number or Keyword
              </label>
              <span id={hintId} className="text-xs text-muted-gray">
                Set numbers without a variant automatically use{' '}
                <code className="rounded bg-canvas px-1 py-0.5 font-mono">-1</code> (e.g.,{' '}
                <code className="rounded bg-canvas px-1 py-0.5 font-mono">77242</code>)
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id={setInputId}
                type="text"
                inputMode="text"
                value={setInput}
                onChange={(e) => {
                  setSetInput(e.target.value);
                  setSearchResults([]);
                  setSearchedQuery('');
                  setError(null);
                }}
                aria-describedby={hintId}
                placeholder="e.g. 77242, 75192-1, or F1 Ferrari"
                className="h-12 flex-1 rounded-xl border border-card-border bg-canvas px-4 text-base font-semibold text-stud-dark placeholder:text-muted-gray focus:border-lego-blue focus:bg-surface"
              />
              <button
                type="submit"
                disabled={loading || searching || !setInput.trim()}
                className="btn-brick-blue touch-target inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-bold disabled:opacity-50"
              >
                {loading || searching ? (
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

        {(searching || searchedQuery === setInput.trim()) && (
          <div className="mt-5 border-t border-card-border pt-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-stud-dark">
                {searching ? 'Searching sets...' : `Suggested sets (${searchResults.length})`}
              </h2>
              {!searching && (
                <button
                  type="button"
                  onClick={() => {
                      setSearchResults([]);
                      setSearchedQuery('');
                  }}
                  className="touch-target inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted-gray transition hover:bg-canvas hover:text-stud-dark"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            {searchResults.length > 0 ? (
              <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1">
                {searchResults.map((result) => (
                  <button
                  type="button"
                  key={result.setNum}
                  onClick={() => void handleAddSearchResult(result)}
                  disabled={loading}
                  className="touch-target flex min-w-0 items-center gap-3 rounded-xl border border-card-border bg-surface p-3 text-left transition hover:border-lego-blue/40 hover:bg-canvas disabled:opacity-60"
                  >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1.5">
                        {addingSetNum === result.setNum ? (
                          <Loader2 className="h-7 w-7 animate-spin text-lego-blue" aria-hidden="true" />
                        ) : result.imageUrl ? (
                          <img
                            src={result.imageUrl}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Boxes className="h-7 w-7 text-muted-gray" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-stud-dark px-2 py-0.5 font-mono text-xs text-surface">
                            {result.setNum}
                          </span>
                          <span className="text-xs text-muted-gray">
                            {result.year} · {result.numParts} pcs
                          </span>
                        </div>
                        <span className="mt-1 block line-clamp-2 text-sm font-bold text-stud-dark">
                        {result.name}
                        </span>
                    </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-gray" aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : !searching ? (
              <p className="rounded-xl border border-card-border bg-canvas px-4 py-3 text-sm text-muted-gray">
                No LEGO sets found matching "{searchedQuery}".
              </p>
            ) : null}
          </div>
        )}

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

                      {!isConfirming && hasApiKey && isLikelySetNumber(set.setNum) && (
                        <button
                          type="button"
                          onClick={() => void handleRefreshSet(set.setNum)}
                          disabled={loading}
                          aria-label={`Refresh inventory for set ${set.setNum}`}
                          title="Refresh inventory"
                          className="touch-target inline-flex h-11 items-center gap-1.5 rounded-xl border border-card-border bg-surface px-3 text-xs font-bold text-stud-dark transition hover:bg-canvas disabled:opacity-50"
                        >
                          {addingSetNum === set.setNum ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span className="hidden sm:inline">Refresh</span>
                        </button>
                      )}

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

                    {isLikelySetNumber(set.setNum) && (
                      <a
                        href={`https://www.lego.com/en-us/service/buildinginstructions/${encodeURIComponent(set.setNum.split('-')[0])}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="touch-target inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-bold text-stud-dark transition hover:bg-canvas"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download Instructions</span>
                      </a>
                    )}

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
