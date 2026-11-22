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
