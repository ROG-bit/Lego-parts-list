import type { LegoPart, LegoSet, PartStatus } from '../types/lego';
import { normalizeSetNumber } from './rebrickable';

export function getPartStatus(part: Pick<LegoPart, 'qtyFound' | 'qtyRequired'>): PartStatus {
  if (part.qtyFound <= 0) return 'missing';
  if (part.qtyFound >= part.qtyRequired) return 'found';
  return 'partial';
}

export function getMissingParts(parts: LegoPart[]): Array<LegoPart & { missingCount: number }> {
  return parts
    .filter((p) => p.qtyFound < p.qtyRequired)
    .map((p) => ({
      ...p,
      missingCount: p.qtyRequired - p.qtyFound,
    }));
}

export function exportMissingAsCsv(set: LegoSet, parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  const header = ['Set_ID', 'Part_Num', 'Part_Name', 'Color', 'Qty_Required', 'Qty_Found', 'Missing_Count'];
  const rows = missing.map((p) => [
    set.setNum,
    p.partNum,
    `"${p.name.replace(/"/g, '""')}"`,
    `"${p.colorName.replace(/"/g, '""')}"`,
    String(p.qtyRequired),
    String(p.qtyFound),
    String(p.missingCount),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function exportMissingAsText(set: LegoSet, parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  if (missing.length === 0) {
    return `${set.setNum} (${set.name}): All parts found!`;
  }
  const lines = missing.map(
    (p) => `${p.missingCount}x\t${p.partNum}\t${p.colorName}\t${p.name}`,
  );
  return [`Missing parts for ${set.setNum} — ${set.name}`, 'Qty\tPart ID\tColor\tName', ...lines].join('\n');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates BrickLink Wanted List XML for easy upload to BrickLink.
 */
export function exportMissingAsBrickLinkXml(parts: LegoPart[]): string {
  const missing = getMissingParts(parts);
  const items = missing
    .map(
      (p) => {
        const brickLinkPartId = p.brickLinkPartId || p.partNum;
        const colorTag =
          p.brickLinkColorId && p.brickLinkColorId.trim()
            ? `\n    <COLOR>${escapeXml(p.brickLinkColorId.trim())}</COLOR>`
            : '';
        return `  <ITEM>
    <ITEMTYPE>P</ITEMTYPE>
    <ITEMID>${escapeXml(brickLinkPartId)}</ITEMID>${colorTag}
    <MINQTY>${p.missingCount}</MINQTY>
    <REMARKS>${escapeXml(p.colorName)}</REMARKS>
  </ITEM>`;
      },
    )
    .join('\n');

  return `<INVENTORY>\n${items}\n</INVENTORY>`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Parses a custom JSON or CSV parts list uploaded by the user.
 * Supports:
 * - JSON: array of parts or `{ setNum, name, parts: [...] }`
 * - CSV: columns like `part_num`/`partId`, `color`/`colorName`, `quantity`/`qty`, `name`, `image_url`
 */
export function parseCustomPartsFile(
  fileName: string,
  rawText: string,
  fallbackSetName?: string,
): { set: LegoSet; parts: LegoPart[] } {
  const now = new Date().toISOString();
  const baseName = fileName.replace(/\.(json|csv|txt)$/i, '') || 'CUSTOM-SET';
  const trimmed = rawText.trim();

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as
      | Array<Record<string, unknown>>
      | { setNum?: string; set_num?: string; name?: string; parts?: Array<Record<string, unknown>> };

    const rawList = Array.isArray(parsed) ? parsed : parsed.parts ?? [];
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error('JSON file does not contain a non-empty parts array.');
    }

    const setNum = normalizeSetNumber(
      (!Array.isArray(parsed) && (parsed.setNum || parsed.set_num)) || fallbackSetName || baseName,
    );
    const setName = (!Array.isArray(parsed) && parsed.name) || `Custom Set (${setNum})`;
    const parts = rawList.map((row, idx) => normalizeCustomRow(row, setNum, idx, now));

    return {
      set: {
        setNum,
        name: setName,
        numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
        imageUrl: null,
        source: 'custom',
        createdAt: now,
        updatedAt: now,
      },
      parts,
    };
  }

  // CSV parsing (supports quoted fields)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one part row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const setNum = normalizeSetNumber(fallbackSetName || baseName);

  const parts: LegoPart[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = (cols[idx] ?? '').trim();
    });
    parts.push(normalizeCustomRow(record, setNum, i - 1, now));
  }

  return {
    set: {
      setNum,
      name: `Custom Import (${setNum})`,
      numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
      imageUrl: null,
      source: 'custom',
      createdAt: now,
      updatedAt: now,
    },
    parts,
  };
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function normalizeCustomRow(
  row: Record<string, unknown>,
  setId: string,
  index: number,
  now: string,
): LegoPart {
  const partNum = String(
    row.partNum ?? row.part_num ?? row.part_id ?? row.part ?? row.id ?? `PART-${index + 1}`,
  ).trim();
  const name = String(row.name ?? row.part_name ?? row.description ?? partNum).trim();
  const colorName = String(row.colorName ?? row.color_name ?? row.color ?? 'Unknown').trim();
  const colorIdRaw = Number(row.colorId ?? row.color_id ?? index + 1000);
  const colorId = Number.isFinite(colorIdRaw) ? colorIdRaw : index + 1000;
  const colorRgb = String(row.colorRgb ?? row.color_rgb ?? row.rgb ?? '94A3B8')
    .replace('#', '')
    .trim();
  const qtyReqRaw = Number(
    row.qtyRequired ?? row.qty_required ?? row.quantity ?? row.qty ?? 1,
  );
  const qtyRequired = Number.isFinite(qtyReqRaw) && qtyReqRaw > 0 ? qtyReqRaw : 1;
  const qtyFoundRaw = Number(row.qtyFound ?? row.qty_found ?? 0);
  const qtyFound = Number.isFinite(qtyFoundRaw)
    ? Math.max(0, Math.min(qtyRequired, qtyFoundRaw))
    : 0;
  const imageUrl = row.imageUrl ?? row.image_url ?? row.part_img_url ?? null;

  return {
    id: `${partNum}__${colorId}__${index}`,
    setId,
    partNum,
    name,
    colorId,
    colorName,
    colorRgb: colorRgb || '94A3B8',
    qtyRequired,
    qtyFound,
    imageUrl: typeof imageUrl === 'string' && imageUrl.length > 0 ? imageUrl : null,
    updatedAt: now,
  };
}
