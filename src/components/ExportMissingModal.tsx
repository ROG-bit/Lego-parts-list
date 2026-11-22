import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileSpreadsheet } from 'lucide-react';
import type { LegoPart, LegoSet } from '../types/lego';
import {
  downloadTextFile,
  exportMissingAsBrickLinkXml,
  exportMissingAsCsv,
  exportMissingAsText,
  getMissingParts,
} from '../services/importExport';
import { ModalDialog } from './ModalDialog';

interface ExportMissingModalProps {
  open: boolean;
  onClose: () => void;
  set: LegoSet | null;
  parts: LegoPart[];
}

export function ExportMissingModal({ open, onClose, set, parts }: ExportMissingModalProps) {
  const [copiedType, setCopiedType] = useState<'text' | 'xml' | null>(null);

  const missing = useMemo(() => getMissingParts(parts), [parts]);
  const totalMissingPieces = useMemo(
    () => missing.reduce((sum, p) => sum + p.missingCount, 0),
    [missing],
  );

  if (!set) return null;

  const handleCopy = async (type: 'text' | 'xml') => {
    const content =
      type === 'text' ? exportMissingAsText(set, parts) : exportMissingAsBrickLinkXml(parts);
    await navigator.clipboard.writeText(content);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Export Missing Parts"
      subtitle={`${set.setNum} — ${missing.length} unique lots (${totalMissingPieces} pieces missing)`}
    >
      {missing.length === 0 ? (
        <div className="rounded-xl border border-baseplate-green/30 bg-baseplate-green/10 p-6 text-center">
          <p className="text-base font-bold text-baseplate-green">All parts accounted for!</p>
          <p className="mt-1 text-sm text-muted-gray">
            Zero missing pieces remain for {set.name}.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopy('text')}
              className="btn-brick-blue touch-target inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold"
            >
              {copiedType === 'text' ? (
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedType === 'text' ? 'Copied List!' : 'Copy Text List'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${set.setNum}-missing.csv`,
                  exportMissingAsCsv(set, parts),
                  'text/csv;charset=utf-8',
                )
              }
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Download CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopy('xml')}
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              {copiedType === 'xml' ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <FileCode2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
              <span>{copiedType === 'xml' ? 'Copied XML!' : 'Copy BrickLink XML'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${set.setNum}-bricklink-wanted.xml`,
                  exportMissingAsBrickLinkXml(parts),
                  'application/xml;charset=utf-8',
                )
              }
              className="touch-target inline-flex h-11 items-center gap-2 rounded-xl border border-card-border bg-surface px-4 text-sm font-semibold text-stud-dark hover:bg-canvas"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download XML</span>
            </button>
          </div>

          {/* Missing Parts Table */}
          <div className="max-h-[48dvh] overflow-auto rounded-xl border border-card-border">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Missing parts for {set.setNum}</caption>
              <thead className="sticky top-0 bg-canvas text-xs font-bold uppercase tracking-wider text-muted-gray">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5">
                    Part ID
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Color
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    Name
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right">
                    Missing
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border bg-surface">
                {missing.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-stud-dark">
                      {item.partNum}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-card-border"
                          style={{ backgroundColor: `#${item.colorRgb.replace(/^#/, '')}` }}
                          aria-hidden="true"
                        />
                        <span>{item.colorName}</span>
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-gray">{item.name}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-bold text-rose-700">
                      {item.missingCount}x
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
