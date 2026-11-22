import { ExternalLink } from 'lucide-react';
import type { LegoPart } from '../types/lego';
import { ModalDialog } from './ModalDialog';

interface PartZoomModalProps {
  part: LegoPart | null;
  onClose: () => void;
}

export function PartZoomModal({ part, onClose }: PartZoomModalProps) {
  if (!part) return null;

  const swatchHex = `#${part.colorRgb.replace(/^#/, '')}`;

  return (
    <ModalDialog
      open={Boolean(part)}
      onClose={onClose}
      title={`${part.partNum} — ${part.colorName}`}
      subtitle={part.name}
    >
      <div className="space-y-4">
        <div className="flex aspect-square max-h-[48dvh] w-full items-center justify-center rounded-2xl border border-card-border bg-surface p-6">
          {part.imageUrl ? (
            <img
              src={part.imageUrl}
              alt={`${part.colorName} ${part.name}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-gray">
              <div className="lego-stud h-16 w-16" style={{ backgroundColor: swatchHex }} />
              <span className="text-sm font-medium">No part render available</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-card-border bg-canvas px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="lego-stud h-5 w-5 shrink-0"
              style={{ backgroundColor: swatchHex }}
              aria-hidden="true"
            />
            <span className="text-sm font-bold text-stud-dark">{part.colorName}</span>
            <span className="font-mono text-xs text-muted-gray">#{part.partNum}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold tabular-nums text-stud-dark">
              {part.qtyFound} / {part.qtyRequired} found
            </span>
            {part.partUrl && (
              <a
                href={part.partUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-lego-blue hover:underline"
              >
                <span>Rebrickable</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
