import { useMemo, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, Loader2, PackagePlus, RefreshCw, Trash2 } from 'lucide-react';
import type { LegoPart, LegoSet } from '../types/lego';
import { createInventoryRefreshPreview } from '../services/inventoryRefresh';
import { ModalDialog } from './ModalDialog';

interface RefreshInventoryModalProps {
  open: boolean;
  currentParts: LegoPart[];
  refreshedSet: LegoSet;
  refreshedParts: LegoPart[];
  onClose: () => void;
  onConfirm: (parts: LegoPart[]) => Promise<void>;
}

export function RefreshInventoryModal({
  open,
  currentParts,
  refreshedSet,
  refreshedParts,
  onClose,
  onConfirm,
}: RefreshInventoryModalProps) {
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(
    () =>
      createInventoryRefreshPreview(
        currentParts,
        refreshedParts,
      ),
    [currentParts, refreshedParts],
  );

  const handleConfirm = async () => {
    setApplying(true);
    setError(null);
    try {
      await onConfirm(preview.parts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh the inventory.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Review Inventory Refresh"
      subtitle={`${refreshedSet.setNum} — ${refreshedSet.name}`}
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-gray">
          Existing found counts are preserved for matching parts. New parts start at zero. Nothing
          changes until you apply this refresh.
        </p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Summary label="Matched" value={preview.preservedCount} />
          <Summary label="Added" value={preview.added.length} />
          <Summary label="Removed" value={preview.removed.length} />
          <Summary label="Qty changed" value={preview.quantityChanges.length} />
        </div>

        {preview.quantityChanges.length > 0 && (
          <ChangeSection
            title="Required quantities changed"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            parts={preview.quantityChanges.map(({ previous, refreshed }) => ({
              key: refreshed.id,
              title: `${refreshed.partNum} · ${refreshed.colorName}`,
              detail: `${previous.qtyRequired} required → ${refreshed.qtyRequired} required · ${previous.qtyFound} found → ${refreshed.qtyFound} kept`,
              warning: previous.qtyFound > refreshed.qtyRequired,
            }))}
          />
        )}

        {preview.added.length > 0 && (
          <ChangeSection
            title="New parts (start at 0 found)"
            icon={<PackagePlus className="h-4 w-4" aria-hidden="true" />}
            parts={preview.added.map((part) => ({
              key: part.id,
              title: `${part.partNum} · ${part.colorName}`,
              detail: `${part.qtyRequired} required`,
              warning: false,
            }))}
          />
        )}

        {preview.removed.length > 0 && (
          <ChangeSection
            title="Parts removed from the inventory"
            icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            parts={preview.removed.map((part) => ({
              key: part.id,
              title: `${part.partNum} · ${part.colorName}`,
              detail: `${part.qtyFound} of ${part.qtyRequired} found`,
              warning: part.qtyFound > 0,
            }))}
          />
        )}

        {preview.removed.some((part) => part.qtyFound > 0) && (
          <p className="flex items-start gap-2 rounded-xl border border-lego-yellow-dark/40 bg-lego-yellow/20 p-3 text-xs font-semibold text-stud-dark">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Removed parts with recorded progress will no longer be in this set after you apply the
            refresh.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-brick-red/30 bg-brick-red/10 p-3 text-sm font-semibold text-brick-red">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-card-border pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="touch-target h-11 rounded-xl border border-card-border px-4 text-sm font-semibold text-stud-dark hover:bg-canvas disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={applying}
            className="btn-brick-blue touch-target inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold disabled:opacity-50"
          >
            {applying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{applying ? 'Applying...' : 'Apply Refresh'}</span>
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-card-border bg-canvas px-3 py-2">
      <p className="text-xs font-medium text-muted-gray">{label}</p>
      <p className="text-lg font-extrabold tabular-nums text-stud-dark">{value}</p>
    </div>
  );
}

function ChangeSection({
  title,
  icon,
  parts,
}: {
  title: string;
  icon: ReactNode;
  parts: Array<{ key: string; title: string; detail: string; warning: boolean }>;
}) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-bold text-stud-dark">
        {icon}
        {title}
      </h3>
      <ul className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-card-border bg-surface p-2">
        {parts.map((part) => (
          <li
            key={part.key}
            className={`rounded-lg px-2.5 py-2 text-xs ${
              part.warning ? 'bg-lego-yellow/20' : 'bg-canvas'
            }`}
          >
            <p className="font-bold text-stud-dark">{part.title}</p>
            <p className="text-muted-gray">{part.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
