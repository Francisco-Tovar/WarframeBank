import React, { useEffect, useState } from 'react';
import { Check, ClipboardPaste, Copy, RotateCcw, X } from 'lucide-react';
import { parseInventoryMarkdown } from '../parser';

interface ImportModalProps {
  isOpen: boolean;
  currentMarkdown: string;
  onClose: () => void;
  onSave: (markdown: string) => void;
  onReset: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  currentMarkdown,
  onClose,
  onSave,
  onReset,
}) => {
  const [draft, setDraft] = useState(currentMarkdown);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(currentMarkdown);
      setCopied(false);
    }
  }, [isOpen, currentMarkdown]);

  if (!isOpen) return null;

  const previewItems = parseInventoryMarkdown(draft);
  const previewFullSets = previewItems.reduce((sum, i) => sum + i.fullSets, 0);
  const previewParts = previewItems.reduce((sum, i) => sum + i.totalStock, 0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#141928] border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
              <ClipboardPaste className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Import / Export Bank Ledger
              </h2>
              <p className="text-xs text-slate-400">
                Paste a new Discord markdown ledger or copy your edited inventory back out.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex-1 flex flex-col gap-3 overflow-hidden">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Paste markdown inventory here (e.g. **Helios Prime** (Vaulted) ...)"
            className="w-full flex-1 min-h-[280px] rounded-xl bg-[#0d111d] border border-slate-700/80 p-3.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 bg-[#0f1422] px-3.5 py-2.5 rounded-lg border border-slate-800">
            <span>
              Detected:{' '}
              <strong className="text-slate-100">{previewItems.length}</strong> items ·{' '}
              <strong className="text-amber-300">{previewFullSets}</strong> full sets ·{' '}
              <strong className="text-sky-300">{previewParts}</strong> parts in stock
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  onClose();
                }}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to default</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-800 bg-[#101420]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={previewItems.length === 0}
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
          >
            Load {previewItems.length} Items
          </button>
        </div>
      </div>
    </div>
  );
};
