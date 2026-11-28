import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { BankPart, ItemCategory } from '../types';
import { VaultedIcon } from './PartIcon';

interface AddItemModalProps {
  isOpen: boolean;
  nextPartNumber: number;
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    category: ItemCategory;
    vaulted: boolean;
    parts: BankPart[];
  }) => void;
}

const PRESET_PARTS: Record<string, string[]> = {
  Warframe: ['Blueprint', 'Chassis', 'Neuroptics', 'Systems'],
  Primary: ['Blueprint', 'Barrel', 'Receiver', 'Stock'],
  Secondary: ['Blueprint', 'Barrel', 'Receiver'],
  Melee: ['Blueprint', 'Blade', 'Handle'],
  Companion: ['Blueprint', 'Carapace', 'Cerebrum', 'Systems'],
  Archwing: ['Blueprint', 'Harness', 'Systems', 'Wings'],
  'Whole Weapon': ['Whole weapon'],
};

interface DraftPart {
  name: string;
  quantity: number;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({
  isOpen,
  nextPartNumber,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Warframe');
  const [vaulted, setVaulted] = useState(false);
  const [parts, setParts] = useState<DraftPart[]>(
    PRESET_PARTS.Warframe.map((p) => ({ name: p, quantity: 0 }))
  );

  useEffect(() => {
    if (isOpen) {
      setName('');
      setCategory('Warframe');
      setVaulted(false);
      setParts(PRESET_PARTS.Warframe.map((p) => ({ name: p, quantity: 0 })));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const applyPreset = (presetKey: string) => {
    const template = PRESET_PARTS[presetKey];
    if (!template) return;
    setParts(template.map((p) => ({ name: p, quantity: 0 })));
  };

  const handleCategoryChange = (nextCat: ItemCategory) => {
    setCategory(nextCat);
    applyPreset(nextCat);
  };

  const validParts = parts.filter((p) => p.name.trim().length > 0);
  const canSubmit = name.trim().length > 0 && validParts.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const finalParts: BankPart[] = validParts.map((p, idx) => ({
      id: `#${nextPartNumber + idx}`,
      name: p.name.trim(),
      quantity: Math.max(0, Math.floor(p.quantity) || 0),
    }));

    onAdd({
      name: name.trim(),
      category,
      vaulted,
      parts: finalParts,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-[#141928] border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Add Item to Bank</h2>
              <p className="text-xs text-slate-400">
                Create a new Warframe, weapon, or companion entry with auto-assigned #IDs.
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

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Item Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Item Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kullervo Prime, Ignis Wraith, Shade Prime..."
              className="w-full px-3 py-2 rounded-lg bg-[#0d111d] border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {/* Category + Vaulted */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 rounded-lg bg-[#0d111d] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-emerald-400 cursor-pointer"
              >
                <option value="Warframe">Warframe</option>
                <option value="Primary">Primary</option>
                <option value="Secondary">Secondary</option>
                <option value="Melee">Melee</option>
                <option value="Archwing">Archwing</option>
                <option value="Companion">Companion</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => setVaulted((v) => !v)}
                className={`flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                  vaulted
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-[#0d111d] border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <VaultedIcon className="w-4 h-4" />
                <span>{vaulted ? 'Vaulted' : 'Not Vaulted'}</span>
              </button>
            </div>
          </div>

          {/* Parts Template Quick Switch */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-300">
                Parts &amp; Starting Stock
              </label>
              <button
                type="button"
                onClick={() => applyPreset('Whole Weapon')}
                className="text-[11px] text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                Use &ldquo;Whole weapon&rdquo; preset
              </button>
            </div>

            <div className="space-y-2">
              {parts.map((part, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-12 text-center font-mono text-[11px] text-slate-500 bg-[#0d111d] border border-slate-800 rounded-md py-1.5">
                    #{nextPartNumber + idx}
                  </span>
                  <input
                    type="text"
                    value={part.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setParts((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, name: val } : p))
                      );
                    }}
                    placeholder="Part name"
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0d111d] border border-slate-700/80 text-xs text-slate-100 focus:outline-none focus:border-emerald-400"
                  />
                  <input
                    type="number"
                    min={0}
                    value={part.quantity}
                    onChange={(e) => {
                      const qty = Math.max(0, parseInt(e.target.value, 10) || 0);
                      setParts((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, quantity: qty } : p))
                      );
                    }}
                    className="w-20 px-2.5 py-1.5 rounded-lg bg-[#0d111d] border border-slate-700/80 text-xs text-center font-semibold text-white tabular-nums focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    disabled={parts.length <= 1}
                    onClick={() => setParts((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                    title="Remove part row"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setParts((prev) => [...prev, { name: '', quantity: 0 }])}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add another part</span>
            </button>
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
            type="submit"
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
          >
            Add to Bank
          </button>
        </div>
      </form>
    </div>
  );
};
