import type { LegoPart, LegoSet, RebrickableSetSearchResult } from '../types/lego';

const API_BASE = 'https://rebrickable.com/api/v3/lego';

interface RebrickableSetResponse {
  set_num: string;
  name: string;
  year: number;
  num_parts: number;
  set_img_url: string | null;
}

interface RebrickablePartItem {
  id: number;
  inv_part_id: number;
  part: {
    part_num: string;
    name: string;
    part_url: string;
    part_img_url: string | null;
    external_ids?: {
      BrickLink?: string[];
    };
  };
  color: {
    id: number;
    name: string;
    rgb: string;
    external_ids?: {
      BrickLink?: string[];
    };
  };
  quantity: number;
  is_spare: boolean;
}

interface RebrickablePartsResponse {
  count: number;
  next: string | null;
  results: RebrickablePartItem[];
}

interface RebrickableSetsResponse {
  count: number;
  next: string | null;
  results: RebrickableSetResponse[];
}

/**
 * Normalizes a LEGO set number: trims whitespace and appends `-1` if no variant suffix is present.
 * Example: "77242" -> "77242-1", "77242-1" -> "77242-1".
 */
export function normalizeSetNumber(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return '';
  return cleaned.includes('-') ? cleaned : `${cleaned}-1`;
}

export function isLikelySetNumber(query: string): boolean {
  return /^\d{3,7}(-\d+)?$/.test(query.trim());
}

async function rebrickableFetch<T>(url: string, apiKey: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Authorization: `key ${apiKey.trim()}`,
      Accept: 'application/json',
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('Invalid or missing Rebrickable API key. Check your key in Settings.');
  }
  if (response.status === 404) {
    throw new Error('Set not found on Rebrickable. Verify the set number (e.g., 77242-1).');
  }
  if (response.status === 429) {
    throw new Error('Rebrickable rate limit reached. Please wait a moment and try again.');
  }
  if (!response.ok) {
    throw new Error(`Rebrickable API error (${response.status}).`);
  }

  return (await response.json()) as T;
}

export async function searchSetsOnRebrickable(
  query: string,
  apiKey: string,
): Promise<RebrickableSetSearchResult[]> {
  if (!apiKey.trim()) {
    throw new Error('Please add your Rebrickable API key in Settings, or import a JSON/CSV file.');
  }

  const response = await rebrickableFetch<RebrickableSetsResponse>(
    `${API_BASE}/sets/?search=${encodeURIComponent(query.trim())}&page_size=12&ordering=-year`,
    apiKey,
  );

  return response.results.map((item) => ({
    setNum: item.set_num,
    name: item.name,
    year: item.year,
    numParts: item.num_parts,
    imageUrl: item.set_img_url,
  }));
}

export async function fetchSetFromRebrickable(
  rawSetNum: string,
  apiKey: string,
  includeSpareParts = false,
): Promise<{ set: LegoSet; parts: LegoPart[] }> {
  if (!apiKey.trim()) {
    throw new Error('Please add your Rebrickable API key in Settings, or import a JSON/CSV file.');
  }

  const setNum = normalizeSetNumber(rawSetNum);
  if (!setNum) {
    throw new Error('Enter a valid LEGO set number (e.g., 77242 or 77242-1).');
  }

  const setMeta = await rebrickableFetch<RebrickableSetResponse>(
    `${API_BASE}/sets/${encodeURIComponent(setNum)}/`,
    apiKey,
  );

  // Aggregate identical part+color entries across sub-inventories/pages
  const partMap = new Map<string, LegoPart>();
  const now = new Date().toISOString();

  let nextUrl: string | null =
    `${API_BASE}/sets/${encodeURIComponent(setNum)}/parts/?page_size=1000&inc_minifig_parts=1`;
  while (nextUrl) {
    const page: RebrickablePartsResponse = await rebrickableFetch<RebrickablePartsResponse>(
      nextUrl,
      apiKey,
    );

    for (const item of page.results) {
      if (item.is_spare && !includeSpareParts) {
        continue;
      }

      const key = `${item.part.part_num}__${item.color.id}`;
      const existing = partMap.get(key);
      if (existing) {
        existing.qtyRequired += item.quantity;
        existing.isSpare = existing.isSpare === true && item.is_spare;
      } else {
        partMap.set(key, {
          id: key,
          setId: setMeta.set_num,
          partNum: item.part.part_num,
          name: item.part.name,
          colorId: item.color.id,
          colorName: item.color.name,
          colorRgb: item.color.rgb || '94A3B8',
          qtyRequired: item.quantity,
          qtyFound: 0,
          imageUrl: item.part.part_img_url,
          partUrl: item.part.part_url,
          isSpare: item.is_spare,
          brickLinkPartId: item.part.external_ids?.BrickLink?.[0],
          brickLinkColorId: item.color.external_ids?.BrickLink?.[0],
          updatedAt: now,
        });
      }
    }

    nextUrl = page.next;
  }

  const parts = Array.from(partMap.values());
  const totalPieces = parts.reduce((sum, p) => sum + p.qtyRequired, 0);

  const set: LegoSet = {
    setNum: setMeta.set_num,
    name: setMeta.name,
    year: setMeta.year,
    numParts: totalPieces || setMeta.num_parts,
    imageUrl: setMeta.set_img_url,
    source: 'rebrickable',
    createdAt: now,
    updatedAt: now,
  };

  return { set, parts };
}

/**
 * Built-in demo set so users can immediately test the tablet checklist, filters,
 * and exports before adding a Rebrickable API key.
 */
export function createSampleSet(): { set: LegoSet; parts: LegoPart[] } {
  const now = new Date().toISOString();
  const setNum = 'DEMO-77242-1';

  const rawParts: Array<Omit<LegoPart, 'id' | 'setId' | 'updatedAt'>> = [
    {
      partNum: '3001',
      name: 'Brick 2 x 4',
      colorId: 4,
      colorName: 'Red',
      colorRgb: 'C91A09',
      qtyRequired: 4,
      qtyFound: 2,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/300121.jpg',
    },
    {
      partNum: '3020',
      name: 'Plate 2 x 4',
      colorId: 0,
      colorName: 'Black',
      colorRgb: '05131D',
      qtyRequired: 6,
      qtyFound: 6,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/302026.jpg',
    },
    {
      partNum: '3023',
      name: 'Plate 1 x 2',
      colorId: 71,
      colorName: 'Light Bluish Gray',
      colorRgb: 'A0A5A9',
      qtyRequired: 8,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4211398.jpg',
    },
    {
      partNum: '54200',
      name: 'Slope 30° 1 x 1 x 2/3 (Cheese Slope)',
      colorId: 14,
      colorName: 'Yellow',
      colorRgb: 'F2CD37',
      qtyRequired: 4,
      qtyFound: 1,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4504369.jpg',
    },
    {
      partNum: '3069b',
      name: 'Tile 1 x 2 with Groove',
      colorId: 15,
      colorName: 'White',
      colorRgb: 'FFFFFF',
      qtyRequired: 5,
      qtyFound: 5,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/306901.jpg',
    },
    {
      partNum: '2780',
      name: 'Technic Pin with Friction Ridges Lengthwise',
      colorId: 0,
      colorName: 'Black',
      colorRgb: '05131D',
      qtyRequired: 10,
      qtyFound: 4,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4121715.jpg',
    },
    {
      partNum: '6141',
      name: 'Plate Round 1 x 1 with Solid Stud',
      colorId: 36,
      colorName: 'Trans-Red',
      colorRgb: 'C91A09',
      qtyRequired: 2,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/614141.jpg',
    },
    {
      partNum: '2431',
      name: 'Tile 1 x 4',
      colorId: 72,
      colorName: 'Dark Bluish Gray',
      colorRgb: '6C6E68',
      qtyRequired: 3,
      qtyFound: 0,
      imageUrl: 'https://cdn.rebrickable.com/media/parts/elements/4211052.jpg',
    },
  ];

  const parts: LegoPart[] = rawParts.map((p) => ({
    ...p,
    id: `${p.partNum}__${p.colorId}`,
    setId: setNum,
    updatedAt: now,
  }));

  const set: LegoSet = {
    setNum,
    name: 'Sample Speed Champions Racer (Demo)',
    year: 2025,
    numParts: parts.reduce((sum, p) => sum + p.qtyRequired, 0),
    imageUrl: null,
    source: 'sample',
    createdAt: now,
    updatedAt: now,
  };

  return { set, parts };
}
