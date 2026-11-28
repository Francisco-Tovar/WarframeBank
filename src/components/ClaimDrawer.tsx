import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MinusCircle,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { ClaimSelection } from '../types';

const STORAGE_IGN_KEY = 'wf_bank_ign_v1';
const STORAGE_MSG_KEY = 'wf_bank_msg_v1';
export const MAX_REQUEST_PARTS = 6;

interface ClaimDrawerProps {
  selections: ClaimSelection[];
  onRemove: (partId: string) => void;
  onSetQuantity: (partId: string, quantity: number) => void;
  onClear: () => void;
  onDeductFromStock: () => void;
}

export function buildDiscordRequestCommand(
  selections: ClaimSelection[],
  ign: string,
  message: string
): string {
  const cleanIgn = ign.trim() || 'YourIGN';
  const expandedParts: string[] = [];

  for (const sel of selections) {
    const isWhole = sel.partName.toLowerCase().includes('whole');
    const label = isWhole
      ? sel.itemName.toLowerCase()
      : `${sel.itemName} ${sel.partName}`.toLowerCase();

    for (let i = 0; i < sel.quantity; i++) {
      if (expandedParts.length < MAX_REQUEST_PARTS) {
        expandedParts.push(label);
      }
    }
  }

  const tokens: string[] = ['/request', `ign:${cleanIgn}`];
  expandedParts.forEach((partLabel, idx) => {
    tokens.push(`item${idx + 1}:${partLabel}`);
  });
  tokens.push('photo1:(attach screenshot)');
  if (message.trim()) {
    tokens.push(`message:${message.trim()}`);
  }

  return tokens.join(' ');
}

export const ClaimDrawer: React.FC<ClaimDrawerProps> = ({
  selections,
  onRemove,
  onSetQuantity,
  onClear,
  onDeductFromStock,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const [ign, setIgn] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_IGN_KEY) || '';
    } catch {
      return '';
    }
  });

  const [message, setMessage] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_MSG_KEY) ?? 'Thank you!';
    } catch {
      return 'Thank you!';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_IGN_KEY, ign);
    } catch {
      // ignore
    }
  }, [ign]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MSG_KEY, message);
    } catch {
      // ignore
    }
  }, [message]);

  if (selections.length === 0) return null;

  const totalPartsCount = selections.reduce((sum, s) => sum + s.quantity, 0);
  const remainingSlots = MAX_REQUEST_PARTS - totalPartsCount;
  const commandText = buildDiscordRequestCommand(selections, ign, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(commandText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[410px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[#151b2d]/95 backdrop-blur-md border border-indigo-400/45 shadow-[0_14px_44px_rgba(0,0,0,0.72)] overflow-hidden">
      {/* Compact Header Bar */}
      <div
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="relative p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
            <ShoppingBag className="w-4 h-4" />
            <span
              className={`absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${totalPartsCount >= MAX_REQUEST_PARTS
                ? 'bg-emerald-400 text-[#0d101b]'
                : 'bg-amber-400 text-[#0d101b]'
                }`}
            >
              {totalPartsCount}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">Bank /request Builder</span>
              <span className="px-1.5 py-0.2 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-amber-300">
                {totalPartsCount}/{MAX_REQUEST_PARTS} parts
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {remainingSlots > 0
                ? `${remainingSlots} ${remainingSlots === 1 ? 'slot' : 'slots'} left this month`
                : 'Monthly 6-part limit reached'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${copied
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy /request'}</span>
          </button>
          <span className="text-slate-400 p-1">
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </span>
        </div>
      </div>

      {/* Expanded Body */}
      {expanded && (
        <div className="border-t border-slate-800 px-3.5 py-3 space-y-3 max-h-[70vh] overflow-y-auto">
          {/* IGN & Message Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Warframe IGN
              </label>
              <input
                type="text"
                value={ign}
                onChange={(e) => setIgn(e.target.value)}
                placeholder="YourName"
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d111d] border border-slate-700/80 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Message (optional)
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Thank you!"
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d111d] border border-slate-700/80 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Selected Parts List */}
          <div className="space-y-1.5">
            {selections.map((sel) => {
              const canDouble = sel.maxAllowed >= 2;
              const canIncrement = canDouble && sel.quantity === 1 && remainingSlots >= 1;

              return (
                <div
                  key={sel.partId}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0f1320] border border-slate-800 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-amber-300 mr-1.5">{sel.partId}</span>
                    <span className="font-medium text-slate-100">{sel.itemName}</span>
                    <span className="text-slate-400"> · {sel.partName}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {canDouble && (
                      <button
                        type="button"
                        disabled={sel.quantity === 1 && !canIncrement}
                        onClick={() => onSetQuantity(sel.partId, sel.quantity === 2 ? 1 : 2)}
                        title={
                          sel.quantity === 2
                            ? 'Switch back to ×1'
                            : canIncrement
                              ? 'Recipe needs 2 — request ×2 (uses 2 of 6 slots)'
                              : 'Not enough monthly slots left for ×2'
                        }
                        className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${sel.quantity === 2
                          ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-400/50'
                          }`}
                      >
                        ×{sel.quantity}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemove(sel.partId)}
                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                      title="Remove part"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ready-to-paste /request Command Preview */}
          <div className="rounded-xl bg-[#0c101b] border border-indigo-500/30 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-indigo-300 font-semibold">
              <span>Discord Command (┊🌸│requests)</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-indigo-300 hover:text-white cursor-pointer"
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <pre className="text-[11px] font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed select-all">
              {commandText}
            </pre>
            <div className="flex items-start gap-1.5 pt-1 text-[10.5px] text-amber-200/85 border-t border-slate-800/80">
              <Camera className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-300" />
              <span>
                Attach your screenshot showing these items aren&apos;t mastered yet in{' '}
                <code className="font-mono text-amber-200">photo1</code>.
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onDeductFromStock}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-[11px] font-semibold text-rose-200 cursor-pointer"
              title="Subtract these requested parts from your local bank stock"
            >
              <MinusCircle className="w-3.5 h-3.5" />
              <span>Deduct from Stock</span>
            </button>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
