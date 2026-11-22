import type { LegoPart } from '../types/lego';

export type ScanConfidence = 'high' | 'medium' | 'low';

export interface RecognizedPartProposal {
  /** Local proposal row ID */
  proposalId: string;
  matchedPart: LegoPart;
  count: number;
  confidence: ScanConfidence;
  reason?: string;
  selected: boolean;
}

export interface ScanAnalysisResult {
  notes: string;
  proposals: RecognizedPartProposal[];
}

/**
 * Resizes a camera/gallery image file on an offscreen canvas so uploads are fast
 * and crisp without sending multi-megabyte raw photos.
 */
export async function resizeImageForVision(
  file: File,
  maxDimension = 1280,
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image canvas.');
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1] ?? '';
    return {
      base64,
      mimeType: 'image/jpeg',
      previewUrl: dataUrl,
    };
  } finally {
    bitmap.close();
  }
}

interface GeminiRawMatch {
  partNum: string;
  colorName: string;
  count: number;
  confidence: ScanConfidence;
  reason?: string;
}

interface GeminiRawResponse {
  notes?: string;
  matches?: GeminiRawMatch[];
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    notes: {
      type: 'string',
      description: 'Brief note about lighting, overlapping pieces, or any ambiguous parts.',
    },
    matches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          partNum: { type: 'string' },
          colorName: { type: 'string' },
          count: { type: 'integer' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          reason: { type: 'string' },
        },
        required: ['partNum', 'colorName', 'count', 'confidence'],
      },
    },
  },
  required: ['matches'],
};

/**
 * Calls Gemini Vision (`gemini-2.5-flash`) with structured JSON output to match
 * physical LEGO parts in the photo against the set's remaining unfound inventory.
 */
export async function recognizeLegoPartsInImage(
  apiKey: string,
  base64Image: string,
  mimeType: string,
  remainingParts: LegoPart[],
): Promise<ScanAnalysisResult> {
  const key = apiKey.trim();
  if (!key) {
    throw new Error('Add your Gemini API key in Settings to use AI Photo Scan.');
  }

  if (remainingParts.length === 0) {
    return { notes: 'All parts in this set are already marked found!', proposals: [] };
  }

  const candidateList = remainingParts.map((p) => ({
    partNum: p.partNum,
    colorName: p.colorName,
    name: p.name,
    qtyNeeded: Math.max(0, p.qtyRequired - p.qtyFound),
  }));

  const prompt = [
    'You are a LEGO set inventory assistant.',
    'Identify every LEGO piece visible in the photo and match each one ONLY to the candidate parts from this specific set listed below.',
    'Rules:',
    '- Use exact `partNum` and `colorName` values from the candidate list.',
    '- Count how many of each matched part+color appear in the photo (do not exceed `qtyNeeded` unless clearly more are shown).',
    '- If a piece is ambiguous (e.g. Black vs Dark Bluish Gray, or 1x3 vs 1x4 plate), pick the best candidate and set confidence to "medium" or "low" with a short `reason`.',
    '- Do not invent part numbers not in the candidate list.',
    '',
    'Candidate remaining parts (JSON):',
    JSON.stringify(candidateList),
  ].join('\n');

  const FLASH_MODELS = ['gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  const requestBody = JSON.stringify({
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: RESPONSE_SCHEMA,
    },
  });

  const callModel = (modelName: string) => {
    const cleanModel = modelName.replace(/^models\//, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${encodeURIComponent(
      key,
    )}`;
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: requestBody,
    });
  };

  let response: Response | null = null;
  const triedModels = new Set<string>();

  for (const model of FLASH_MODELS) {
    triedModels.add(model);
    const attempt = await callModel(model);
    response = attempt;
    // Retry next model on 404 (not found) or 503 (temporary high demand)
    if (attempt.status !== 404 && attempt.status !== 503) break;
  }

  // If preset models returned 404 or 503, query ListModels for any other active Flash model
  if (response && (response.status === 404 || response.status === 503)) {
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
    );
    if (listRes.ok) {
      const listData = (await listRes.json()) as {
        models?: Array<{ name: string; supportedGenerationMethods?: string[] }>;
      };
      const candidates = (listData.models ?? []).filter(
        (m) =>
          m.supportedGenerationMethods?.includes('generateContent') &&
          m.name.includes('gemini') &&
          m.name.includes('flash') &&
          !m.name.includes('tts') &&
          !m.name.includes('image') &&
          !m.name.includes('live') &&
          !triedModels.has(m.name.replace(/^models\//, '')),
      );
      for (const candidate of candidates.slice(0, 3)) {
        const attempt = await callModel(candidate.name);
        response = attempt;
        if (attempt.status !== 404 && attempt.status !== 503) break;
      }
    }
  }

  if (!response) {
    throw new Error('Could not reach Gemini API.');
  }

  if (!response.ok) {
    const rawErr = await response.text();
    let parsedMsg = rawErr.slice(0, 180);
    try {
      const errJson = JSON.parse(rawErr) as { error?: { message?: string } };
      if (errJson.error?.message) parsedMsg = errJson.error.message;
    } catch {
      // Keep raw snippet
    }
    if (response.status === 503) {
      throw new Error(`Gemini servers are temporarily busy (503): ${parsedMsg}`);
    }
    if (response.status === 429) {
      throw new Error('Gemini API rate limit reached. Wait a few seconds and try again.');
    }
    throw new Error(`Gemini API error (${response.status}): ${parsedMsg}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try a clearer photo.');
  }

  const parsed = JSON.parse(rawText) as GeminiRawResponse;
  const rawMatches = Array.isArray(parsed.matches) ? parsed.matches : [];

  // Map proposals back to actual LegoPart records in remainingParts
  const byExactKey = new Map<string, LegoPart>();
  const byPartNum = new Map<string, LegoPart[]>();
  for (const p of remainingParts) {
    byExactKey.set(`${p.partNum.toLowerCase()}__${p.colorName.toLowerCase()}`, p);
    const arr = byPartNum.get(p.partNum.toLowerCase()) ?? [];
    arr.push(p);
    byPartNum.set(p.partNum.toLowerCase(), arr);
  }

  // Merge duplicate proposals for the same part.id
  const merged = new Map<string, RecognizedPartProposal>();

  rawMatches.forEach((m, idx) => {
    const pNum = String(m.partNum ?? '').trim().toLowerCase();
    const cName = String(m.colorName ?? '').trim().toLowerCase();

    let matched = byExactKey.get(`${pNum}__${cName}`);
    if (!matched) {
      const samePart = byPartNum.get(pNum);
      if (samePart && samePart.length === 1) {
        matched = samePart[0];
      }
    }
    if (!matched) return;

    const maxAddable = Math.max(1, matched.qtyRequired - matched.qtyFound);
    const count = Math.max(1, Math.min(maxAddable, Number(m.count) || 1));

    const existing = merged.get(matched.id);
    if (existing) {
      existing.count = Math.min(maxAddable, existing.count + count);
      return;
    }

    const confidence: ScanConfidence =
      m.confidence === 'high' || m.confidence === 'medium' || m.confidence === 'low'
        ? m.confidence
        : 'medium';

    merged.set(matched.id, {
      proposalId: `${matched.id}__${idx}`,
      matchedPart: matched,
      count,
      confidence,
      reason: m.reason,
      selected: confidence !== 'low',
    });
  });

  return {
    notes: parsed.notes || '',
    proposals: Array.from(merged.values()),
  };
}
