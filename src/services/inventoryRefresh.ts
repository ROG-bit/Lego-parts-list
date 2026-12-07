import type { LegoPart } from '../types/lego';

export interface InventoryRefreshChange {
  previous: LegoPart;
  refreshed: LegoPart;
}

export interface InventoryRefreshPreview {
  parts: LegoPart[];
  added: LegoPart[];
  removed: LegoPart[];
  quantityChanges: InventoryRefreshChange[];
  preservedCount: number;
}

function getPartKey(part: LegoPart, color: 'id' | 'name'): string {
  const colorKey =
    color === 'id' ? String(part.colorId) : part.colorName.trim().toLowerCase();
  return `${part.partNum.trim().toLowerCase()}__${colorKey}`;
}

function addToGroup(
  groups: Map<string, LegoPart[]>,
  key: string,
  part: LegoPart,
): void {
  const group = groups.get(key);
  if (group) {
    group.push(part);
  } else {
    groups.set(key, [part]);
  }
}

export function createInventoryRefreshPreview(
  currentParts: LegoPart[],
  refreshedParts: LegoPart[],
): InventoryRefreshPreview {
  const currentById = new Map<string, LegoPart>();
  const currentByName = new Map<string, LegoPart[]>();
  const remainingCurrent = new Set(currentParts);
  const refreshedNameCounts = new Map<string, number>();
  for (const part of currentParts) {
    currentById.set(getPartKey(part, 'id'), part);
    addToGroup(currentByName, getPartKey(part, 'name'), part);
  }
  for (const part of refreshedParts) {
    const key = getPartKey(part, 'name');
    refreshedNameCounts.set(key, (refreshedNameCounts.get(key) ?? 0) + 1);
  }

  const added: LegoPart[] = [];
  const quantityChanges: InventoryRefreshChange[] = [];
  let preservedCount = 0;

  const parts = refreshedParts.map((part) => {
    const idMatch = currentById.get(getPartKey(part, 'id'));
    let current = idMatch && remainingCurrent.has(idMatch) ? idMatch : undefined;
    if (!current && refreshedNameCounts.get(getPartKey(part, 'name')) === 1) {
      const nameMatches = (currentByName.get(getPartKey(part, 'name')) ?? []).filter((match) =>
        remainingCurrent.has(match),
      );
      if (nameMatches.length === 1) current = nameMatches[0];
    }

    if (!current) {
      const addedPart = { ...part, qtyFound: 0 };
      added.push(addedPart);
      return addedPart;
    }

    remainingCurrent.delete(current);
    preservedCount++;
    const refreshed = {
      ...part,
      id: current.id,
      qtyFound: Math.max(0, Math.min(part.qtyRequired, current.qtyFound)),
    };

    if (current.qtyRequired !== refreshed.qtyRequired) {
      quantityChanges.push({ previous: current, refreshed });
    }
    return refreshed;
  });

  return {
    parts,
    added,
    removed: Array.from(remainingCurrent),
    quantityChanges,
    preservedCount,
  };
}
