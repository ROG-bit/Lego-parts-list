import { useState } from 'react';
import { Check, CheckCheck, Minus, Plus, RotateCcw, ZoomIn } from 'lucide-react';
import type { LegoPart } from '../types/lego';
import { getPartStatus } from '../services/importExport';

interface PartCardProps {
  part: LegoPart;
  onChangeQty: (partId: string, nextQty: number) => void;
  onZoomPart: (part: LegoPart) => void;
}

export function PartCard({ part, onChangeQty, onZoomPart }: PartCardProps) {
  const [imgError, setImgError] = useState(false);
  const status = getPartStatus(part);
  const isDone = status === 'found';
  const isPartial = status === 'partial';

  const handleTapIncrement = () => {
    if (part.qtyFound < part.qtyRequired) {
      onChangeQty(part.id, part.qtyFound + 1);
    } else {
      onChangeQty(part.id, part.qtyRequired - 1);
    }
  };

  const swatchHex = `#${part.colorRgb.replace(/^#/, '')}`;

  return (
    <article
      className={`part-card relative rounded-2xl transition-all duration-150 ${
        isDone
          ? 'border-[1.5px] border-card-border bg-[#F8FAFC] opacity-55 hover:opacity-90'
          : isPartial
            ? 'border-2 border-lego-blue bg-surface shadow-sm'
            : 'border-[1.5px] border-card-border bg-surface shadow-xs hover:border-slate-300'
      }`}
    >
      {/* Top Row: [●] Color Name  +  Bold Qty Multiplier (2x) or Green Checkmark */}
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className="lego-stud h-4 w-4 shrink-0"
            style={{ backgroundColor: swatchHex }}
            aria-hidden="true"
          />
          <span className="truncate text-xs font-semibold text-muted-gray">{part.colorName}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-[20px] font-extrabold leading-none tabular-nums text-stud-dark">
            {part.qtyRequired}x
          </span>
          {isDone && (
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full bg-baseplate-green text-white"
              aria-label="Completed"
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>

      {/* Center: High-Res Part Render on Pure White (#FFFFFF) + Part ID & Name */}
      <div className="relative flex flex-col px-3 pb-2.5 pt-2">
        <button
          type="button"
          onClick={() => onZoomPart(part)}
          aria-label={`Zoom image for ${part.colorName} ${part.name}`}
          title="Zoom part image"
          className="absolute right-3 top-2 z-[1] flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-surface/90 text-muted-gray shadow-2xs transition hover:border-lego-blue hover:text-lego-blue"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleTapIncrement}
          aria-label={`${part.name}, ${part.colorName}, ${part.qtyFound} of ${part.qtyRequired} found. Tap to ${
            isDone ? 'decrement' : 'increment'
          }.`}
          className="group flex flex-col text-left focus-visible:rounded-xl"
        >
          <div className="mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-surface p-2">
            {part.imageUrl && !imgError ? (
              <img
                src={part.imageUrl}
                alt={`${part.colorName} ${part.name}`}
                loading="lazy"
                decoding="async"
                onError={() => setImgError(true)}
                className="h-full w-full object-contain transition-transform duration-150 group-active:scale-95"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-gray">
                <div
                  className="lego-stud mb-1.5 h-10 w-10"
                  style={{ backgroundColor: swatchHex }}
                />
                <span className="text-xs font-medium">No image</span>
              </div>
            )}
          </div>

          <p className="truncate font-mono text-[13px] font-medium text-muted-gray">
            {part.partNum}
            {part.isSpare ? ' • Spare' : ''}
          </p>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-stud-dark">
            {part.name}
          </h3>
        </button>
      </div>

      {/* Bottom: Tactile Stepper / Check Bar */}
      <div
        className={`flex items-center gap-1.5 rounded-b-[14px] border-t px-2.5 py-2.5 ${
          isPartial
            ? 'border-lego-blue/25 bg-lego-blue-tint'
            : isDone
              ? 'border-card-border bg-[#F8FAFC]'
              : 'border-card-border bg-canvas/50'
        }`}
      >
        <button
          type="button"
          onClick={() => onChangeQty(part.id, Math.max(0, part.qtyFound - 1))}
          disabled={part.qtyFound <= 0}
          aria-label={`Decrease found count for ${part.partNum}`}
          className="touch-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-card-border bg-surface text-stud-dark transition hover:bg-canvas active:scale-95 disabled:opacity-35"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleTapIncrement}
          className={`touch-target flex h-11 flex-1 items-center justify-center gap-1 rounded-xl text-sm font-extrabold tabular-nums transition active:scale-95 ${
            isDone
              ? 'bg-baseplate-green text-white hover:bg-baseplate-green-dark'
              : 'btn-brick-blue'
          }`}
        >
          {isDone ? (
            <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          )}
          <span>
            {part.qtyFound} / {part.qtyRequired}
          </span>
        </button>

        {part.qtyRequired > 1 && (
          <button
            type="button"
            onClick={() => onChangeQty(part.id, isDone ? 0 : part.qtyRequired)}
            aria-label={
              isDone
                ? `Reset ${part.partNum} to 0`
                : `Mark all ${part.qtyRequired} of ${part.partNum} found`
            }
            title={isDone ? 'Reset to 0' : 'Mark all found'}
            className={`touch-target flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
              isDone
                ? 'border-card-border bg-surface text-muted-gray hover:bg-canvas'
                : 'border-lego-yellow-dark/40 bg-lego-yellow text-stud-dark hover:bg-lego-yellow/90'
            }`}
          >
            {isDone ? (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            ) : (
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </article>
  );
}
