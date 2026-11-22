import { useState } from 'react';
import { Check, CheckCheck, Minus, Plus, RotateCcw, ZoomIn } from 'lucide-react';
import type { LegoPart } from '../types/lego';
import { getPartStatus } from '../services/importExport';

interface PartCardProps {
  part: LegoPart;
  onChangeQty: (partId: string, nextQty: number) => void;
  onZoomPart: (part: LegoPart) => void;
}

function getSpecialPartBadges(part: LegoPart): Array<'Sticker' | 'Minifig'> {
  const name = part.name.toLowerCase();
  const partNum = part.partNum.toLowerCase();
  const badges: Array<'Sticker' | 'Minifig'> = [];

  if (name.includes('sticker') || partNum.includes('stk')) badges.push('Sticker');
  if (
    ['973', '970', '3626', '3815', '3816', '3817'].some((prefix) =>
      partNum.startsWith(prefix),
    ) ||
    name.includes('minifig')
  ) {
    badges.push('Minifig');
  }

  return badges;
}

export function PartCard({ part, onChangeQty, onZoomPart }: PartCardProps) {
  const [imgError, setImgError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const status = getPartStatus(part);
  const isDone = status === 'found';
  const isPartial = status === 'partial';
  const specialBadges = getSpecialPartBadges(part);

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
      className={`part-card relative rounded-2xl active:scale-[0.96] transition-[transform,opacity,border-color,box-shadow] duration-300 ease-[var(--ease-ios-spring)] ${
        isDone
          ? 'border-[1.5px] border-card-border bg-[#F8FAFC] dark:bg-[#13161C] opacity-55 hover:opacity-90'
          : isPartial
            ? 'border-2 border-lego-blue bg-surface shadow-sm'
            : 'border-[1.5px] border-card-border bg-surface shadow-xs hover:border-muted-gray/50'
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
              key="completed"
              className="ios-pop-badge flex h-6 w-6 items-center justify-center rounded-full bg-baseplate-green text-white"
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
          className="absolute right-3 top-2 z-[1] flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-slate-600 shadow-2xs transition hover:border-lego-blue hover:text-lego-blue"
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
          <div className="mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-card-border/80 bg-white p-2 dark:border-white/10">
            {part.imageUrl && !imgError ? (
              <img
                src={part.imageUrl}
                alt={`${part.colorName} ${part.name}`}
                loading="lazy"
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImgError(true)}
                className={`h-full w-full object-contain transition-[transform,opacity] duration-200 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                } group-active:scale-95`}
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

          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate font-mono text-[13px] font-medium text-muted-gray">
              {part.partNum}
              {part.isSpare ? ' • Spare' : ''}
            </p>
            {specialBadges.map((badge) => (
              <span
                key={badge}
                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                  badge === 'Sticker'
                    ? 'bg-lego-yellow/35 text-stud-dark'
                    : 'bg-lego-blue-tint text-lego-blue'
                }`}
              >
                {badge}
              </span>
            ))}
          </div>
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
              ? 'border-card-border bg-surface dark:bg-[#13161C]'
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
          <span
            key={`${part.qtyFound}-${part.qtyRequired}`}
            className="ios-pop-badge inline-block"
          >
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
