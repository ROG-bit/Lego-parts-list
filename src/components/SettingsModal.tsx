import { useId, useState, type FormEvent } from 'react';
import { Check, Copy, Eye, EyeOff, Link2, Moon } from 'lucide-react';
import type { AppSettings } from '../types/lego';
import { buildSetupLink } from '../services/storage';
import { ModalDialog } from './ModalDialog';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
}

const APPS_SCRIPT_SNIPPET = `// Full 2-tab LEGO_Inventory_DB script (Sets + Inventory)
// Also saved in your repo at: scripts/google-apps-script/Code.gs
const SETS_SHEET = 'Sets';
const INVENTORY_SHEET = 'Inventory';
const SETS_HEADERS = ['Set_Num','Set_Name','Set_Img_URL','Total_Parts','Found_Parts','Status','Last_Updated'];
const INVENTORY_HEADERS = ['Record_ID','Set_Num','Part_Num','Part_Name','Color_Name','Color_Hex','Part_Img_URL','Qty_Required','Qty_Found','Is_Complete','BrickLink_Part_ID','BrickLink_Color_ID'];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) { sheet.appendRow(headers); sheet.setFrozenRows(1); }
  return sheet;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const setId = (e && e.parameter && e.parameter.setId) || '';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sSheet = ss.getSheetByName(SETS_SHEET);
  const iSheet = ss.getSheetByName(INVENTORY_SHEET);
  const sets = [], inventory = [];
  if (sSheet && sSheet.getLastRow() > 1) {
    sSheet.getDataRange().getValues().slice(1).forEach(function(r) {
      if (!setId || String(r[0]) === String(setId)) {
        sets.push({ Set_Num: String(r[0]), Set_Name: String(r[1]), Set_Img_URL: String(r[2]||''), Total_Parts: Number(r[3]||0), Found_Parts: Number(r[4]||0), Status: String(r[5]||'in_progress'), Last_Updated: String(r[6]||'') });
      }
    });
  }
  if (iSheet && iSheet.getLastRow() > 1) {
    iSheet.getDataRange().getValues().slice(1).forEach(function(r) {
      if (!setId || String(r[1]) === String(setId)) {
        inventory.push({ Record_ID: String(r[0]), Set_Num: String(r[1]), Part_Num: String(r[2]), Part_Name: String(r[3]), Color_Name: String(r[4]), Color_Hex: String(r[5]||'94A3B8'), Part_Img_URL: String(r[6]||''), Qty_Required: Number(r[7]||0), Qty_Found: Number(r[8]||0), Is_Complete: r[9] === true || String(r[9]).toUpperCase() === 'TRUE', BrickLink_Part_ID: String(r[10]||''), BrickLink_Color_ID: String(r[11]||'') });
      }
    });
  }
  return json_({ ok: true, sets: sets, inventory: inventory });
}
function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  const sSheet = getOrCreateSheet_(SETS_SHEET, SETS_HEADERS);
  const iSheet = getOrCreateSheet_(INVENTORY_SHEET, INVENTORY_HEADERS);
  if (payload.action === 'deleteSet' && payload.setNum) {
    const t = String(payload.setNum);
    const sr = sSheet.getDataRange().getValues();
    for (let i = sr.length - 1; i >= 1; i--) { if (String(sr[i][0]) === t) sSheet.deleteRow(i + 1); }
    const ir = iSheet.getDataRange().getValues();
    for (let i = ir.length - 1; i >= 1; i--) { if (String(ir[i][1]) === t) iSheet.deleteRow(i + 1); }
    return json_({ ok: true, message: 'Deleted ' + t + ' from Google Sheets.' });
  }
  if (payload.set && payload.set.Set_Num) {
    const s = payload.set;
    const vals = [s.Set_Num, s.Set_Name, s.Set_Img_URL||'', Number(s.Total_Parts||0), Number(s.Found_Parts||0), s.Status||'in_progress', s.Last_Updated||new Date().toISOString()];
    const rows = sSheet.getDataRange().getValues();
    let idx = -1;
    for (let i = 1; i < rows.length; i++) { if (String(rows[i][0]) === String(s.Set_Num)) { idx = i + 1; break; } }
    if (idx > 0) sSheet.getRange(idx, 1, 1, SETS_HEADERS.length).setValues([vals]); else sSheet.appendRow(vals);
  }
  const items = payload.inventory || [];
  if (items.length > 0) {
    const existing = iSheet.getDataRange().getValues();
    const map = new Map();
    for (let i = 1; i < existing.length; i++) map.set(String(existing[i][0]), i + 1);
    const toAppend = [];
    items.forEach(function(r) {
      const vals = [r.Record_ID, r.Set_Num, r.Part_Num, r.Part_Name, r.Color_Name, r.Color_Hex||'94A3B8', r.Part_Img_URL||'', Number(r.Qty_Required||0), Number(r.Qty_Found||0), Boolean(r.Is_Complete), r.BrickLink_Part_ID||'', r.BrickLink_Color_ID||''];
      const rowNum = map.get(String(r.Record_ID));
      if (rowNum) iSheet.getRange(rowNum, 1, 1, INVENTORY_HEADERS.length).setValues([vals]); else toAppend.push(vals);
    });
    if (toAppend.length > 0) iSheet.getRange(iSheet.getLastRow() + 1, 1, toAppend.length, INVENTORY_HEADERS.length).setValues(toAppend);
  }
  return json_({ ok: true, updated: items.length, message: 'Synced ' + items.length + ' parts to Google Sheets.' });
}`;

export function SettingsModal({ open, onClose, settings, onSave }: SettingsModalProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedSetupLink, setCopiedSetupLink] = useState(false);

  const apiKeyId = useId();
  const geminiKeyId = useId();
  const webhookId = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      rebrickableApiKey: draft.rebrickableApiKey.trim(),
      geminiApiKey: draft.geminiApiKey.trim(),
      sheetsWebhookUrl: draft.sheetsWebhookUrl.trim(),
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Settings & Sync"
      subtitle="Stored locally in your browser. Never sent anywhere except Rebrickable or your Google Sheet."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Rebrickable API Key */}
        <div className="space-y-1.5">
          <label htmlFor={apiKeyId} className="block text-sm font-bold text-stud-dark">
            Rebrickable API Key
          </label>
          <p className="text-xs text-muted-gray">
            Free at{' '}
            <a
              href="https://rebrickable.com/api/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-amber-700 underline"
            >
              rebrickable.com/api
            </a>{' '}
            (Profile &rarr; Settings &rarr; API).
          </p>
          <div className="flex gap-2">
            <input
              id={apiKeyId}
              type={showKey ? 'text' : 'password'}
              value={draft.rebrickableApiKey}
              onChange={(e) => setDraft({ ...draft, rebrickableApiKey: e.target.value })}
              placeholder="Paste your Rebrickable API key"
              className="h-11 flex-1 rounded-xl border border-card-border bg-canvas px-3.5 font-mono text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              className="touch-target flex h-11 w-11 items-center justify-center rounded-xl border border-card-border bg-surface text-muted-gray hover:bg-canvas"
            >
              {showKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Gemini Vision API Key (Optional) */}
        <div className="space-y-1.5">
          <label htmlFor={geminiKeyId} className="block text-sm font-bold text-stud-dark">
            Gemini API Key (Optional — for AI Photo Scan)
          </label>
          <p className="text-xs text-muted-gray">
            Free tier at{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-amber-700 underline"
            >
              aistudio.google.com/apikey
            </a>{' '}
            to recognize parts from camera photos.
          </p>
          <div className="flex gap-2">
            <input
              id={geminiKeyId}
              type={showGeminiKey ? 'text' : 'password'}
              value={draft.geminiApiKey}
              onChange={(e) => setDraft({ ...draft, geminiApiKey: e.target.value })}
              placeholder="Paste your Gemini API key (AIza...)"
              className="h-11 flex-1 rounded-xl border border-card-border bg-canvas px-3.5 font-mono text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
            />
            <button
              type="button"
              onClick={() => setShowGeminiKey((v) => !v)}
              aria-label={showGeminiKey ? 'Hide Gemini API key' : 'Show Gemini API key'}
              className="touch-target flex h-11 w-11 items-center justify-center rounded-xl border border-card-border bg-surface text-muted-gray hover:bg-canvas"
            >
              {showGeminiKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Google Sheets Webhook */}
        <div className="space-y-1.5">
          <label htmlFor={webhookId} className="block text-sm font-bold text-stud-dark">
            Google Apps Script Webhook URL (Optional)
          </label>
          <p className="text-xs text-muted-gray">
            Syncs <code className="rounded bg-canvas px-1">Set_ID, Part_Num, Color, Qty_Required, Qty_Found, Status, Updated_At</code>{' '}
            via POST/GET.
          </p>
          <input
            id={webhookId}
            type="url"
            value={draft.sheetsWebhookUrl}
            onChange={(e) => setDraft({ ...draft, sheetsWebhookUrl: e.target.value })}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="h-11 w-full rounded-xl border border-card-border bg-canvas px-3.5 text-sm text-stud-dark focus:border-lego-yellow focus:bg-surface"
          />
        </div>

        {/* Preferences */}
        <div className="space-y-2.5 rounded-xl border border-card-border bg-canvas p-3.5">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-medium text-stud-dark">
              <Moon className="h-4 w-4 text-lego-blue" aria-hidden="true" />
              Dark Mode
            </span>
            <input
              type="checkbox"
              checked={draft.darkMode}
              onChange={(e) => setDraft({ ...draft, darkMode: e.target.checked })}
              className="h-5 w-5 rounded accent-lego-blue"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-medium text-stud-dark">
              Include spare parts when fetching from Rebrickable
            </span>
            <input
              type="checkbox"
              checked={draft.includeSpareParts}
              onChange={(e) => setDraft({ ...draft, includeSpareParts: e.target.checked })}
              className="h-5 w-5 rounded accent-amber-500"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-medium text-stud-dark">
              Auto-sync to Google Sheets on part tap (debounced)
            </span>
            <input
              type="checkbox"
              checked={draft.autoSyncOnChange}
              onChange={(e) => setDraft({ ...draft, autoSyncOnChange: e.target.checked })}
              className="h-5 w-5 rounded accent-amber-500"
            />
          </label>
        </div>

        {/* Apps Script Helper */}
        <details className="rounded-xl border border-card-border bg-canvas p-3.5">
          <summary className="cursor-pointer text-sm font-bold text-stud-dark">
            Google Apps Script Template (Code.gs)
          </summary>
          <div className="mt-3 space-y-2">
            <p className="text-xs text-muted-gray">
              In Google Sheets: <strong>Extensions &rarr; Apps Script</strong>, paste this code, and
              click <strong>Deploy &rarr; New deployment &rarr; Web app</strong> (Execute as: Me, Who
              has access: Anyone).
            </p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
                setCopiedScript(true);
                setTimeout(() => setCopiedScript(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stud-dark px-3 py-1.5 text-xs font-semibold text-surface hover:opacity-90"
            >
              {copiedScript ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedScript ? 'Copied Code.gs' : 'Copy Code.gs'}</span>
            </button>
          </div>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-card-border pt-4">
          <button
            type="button"
            onClick={async () => {
              const url = buildSetupLink(draft);
              await navigator.clipboard.writeText(url);
              setCopiedSetupLink(true);
              setTimeout(() => setCopiedSetupLink(false), 2500);
            }}
            className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-lego-blue/30 bg-lego-blue-tint px-3.5 text-xs font-bold text-lego-blue hover:bg-lego-blue/15"
            title="Copy a private link to transfer these keys to your tablet or phone"
          >
            {copiedSetupLink ? (
              <Check className="h-4 w-4 text-baseplate-green" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copiedSetupLink ? 'Copied Setup Link!' : 'Copy Setup Link'}</span>
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="touch-target h-11 rounded-xl border border-card-border px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-brick-blue touch-target h-11 rounded-xl px-5 text-sm font-bold"
            >
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
