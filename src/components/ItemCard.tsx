import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Minus, Plus, Star, Trash2 } from 'lucide-react';
import type { BankItem, BankPart } from '../types';
import { fetchWarframeImage, getCachedImageUrl } from '../warframeImages';
import { CategorySilhouette, PartIcon, VaultedIcon } from './PartIcon';

interface ItemCardProps {
  item: BankItem;
  editMode: boolean;
  isStarred: boolean;
  onToggleStar: (itemKey: string) => void;
  selectedPartIds: Set<string>;
  onTogglePartClaim: (item: BankItem, part: BankPart) => void;
  onClaimFullSet: (item: BankItem) => void;
  onAdjustPart: (itemKey: string, partId: string, delta: number) => void;
  onAdjustSet: (itemKey: string, delta: number) => void;
  onRemoveItem: (itemKey: string) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  editMode,
  isStarred,
  onToggleStar,
  selectedPartIds,
  onTogglePartClaim,
  onClaimFullSet,
  onAdjustPart,
  onAdjustSet,
  onRemoveItem,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null | undefined>(() =>
    getCachedImageUrl(item.name)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = getCachedImageUrl(item.name);
    if (cached !== undefined) {
      setImageUrl(cached);
      return;
    }

    fetchWarframeImage(item.name).then((url) => {
      if (active) setImageUrl(url);
    });

    return () => {
      active = false;
    };
  }, [item.name]);

  const cardVariant =
    item.status === 'full-set'
      ? 'card-full-set'
      : item.status === 'partial'
        ? 'card-partial'
        : 'card-out-of-stock';

  const allSetPartsSelected =
    item.fullSets > 0 && item.parts.every((p) => selectedPartIds.has(p.id));

  const missingNames = item.missingParts.map((p) => p.name);

  return (
    <article
      className={`group relative flex flex-col rounded-xl border transition-all duration-200 overflow-hidden ${cardVariant} ${
        editMode ? 'ring-1 ring-emerald-400/25' : ''
      }`}
    >
      {/* Top Header Row — matching AlecaFrame */}
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => onToggleStar(item.key)}
            title={isStarred ? 'Remove from watchlist' : 'Star / Watch item'}
            className={`shrink-0 p-0.5 rounded transition-colors cursor-pointer ${
              isStarred
                ? 'text-amber-400 hover:text-amber-300'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Star className="w-3.5 h-3.5" fill={isStarred ? 'currentColor' : 'none'} />
          </button>

          <h3
            className={`truncate text-[14px] font-semibold tracking-tight ${
              item.status === 'full-set'
                ? 'text-amber-100'
                : item.status === 'partial'
                  ? 'text-slate-100'
                  : 'text-slate-300'
            }`}
            title={item.name}
          >
            {item.name}
          </h3>
        </div>

        {/* Right Header Action: Edit controls OR Claim Set / Category pill */}
        <div className="flex items-center gap-1 shrink-0">
          {editMode ? (
            <>
              <button
                type="button"
                disabled={item.fullSets <= 0}
                onClick={() => onAdjustSet(item.key, -1)}
                title="Remove 1 full set from stock"
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-30 border border-rose-400/35 text-rose-200 text-[10.5px] font-semibold cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-2.5 h-2.5" />
                <span>Set</span>
              </button>
              <button
                type="button"
                onClick={() => onAdjustSet(item.key, 1)}
                title="Add 1 full set to stock"
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-semibold cursor-pointer"
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Set</span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveItem(item.key)}
                title={`Delete ${item.name} from bank`}
                className="p-1 rounded bg-slate-900/70 hover:bg-rose-600/30 border border-slate-700/60 hover:border-rose-400/50 text-slate-400 hover:text-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          ) : item.fullSets > 0 ? (
            <button
              type="button"
              onClick={() => onClaimFullSet(item)}
              title={
                allSetPartsSelected
                  ? 'Remove set from claim list'
                  : 'Add 1 full set to claim list'
              }
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                allSetPartsSelected
                  ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              {allSetPartsSelected ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Selected</span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" />
                  <span>Claim Set</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded bg-slate-900/60 text-slate-400 border border-slate-700/50">
              {item.category}
            </span>
          )}
        </div>
      </div>

      {/* Main Content Area: Left Artwork Portrait + Right Component Slots Grid */}
      <div className="flex items-center gap-3 px-3 py-2 flex-1">
        {/* Portrait Box */}
        <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center rounded-lg bg-[#0e121d]/55 border border-white/5 overflow-hidden">
          {item.status === 'full-set' && (
            <div className="absolute inset-0 bg-radial from-amber-400/18 via-transparent to-transparent pointer-events-none" />
          )}
          {item.status === 'partial' && (
            <div className="absolute inset-0 bg-radial from-sky-400/15 via-transparent to-transparent pointer-events-none" />
          )}

          {imageUrl && !imgFailed ? (
            <img
              src={imageUrl}
              alt={item.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-[76px] h-[76px] object-contain transition-all duration-300 ${
                item.status === 'out-of-stock'
                  ? 'opacity-45 grayscale-[45%] group-hover:opacity-75 group-hover:grayscale-0'
                  : 'drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] group-hover:scale-105'
              }`}
            />
          ) : (
            <CategorySilhouette
              category={item.category}
              className={`w-11 h-11 ${
                item.status === 'full-set'
                  ? 'text-amber-300/70'
                  : item.status === 'partial'
                    ? 'text-sky-300/60'
                    : 'text-slate-600'
              }`}
            />
          )}
        </div>

        {/* Component Slots Grid */}
        <div className="flex-1 min-w-0">
          {item.isWholeWeapon ? (
            <div className="flex flex-col gap-1.5">
              {item.parts.map((part) => {
                const inStock = part.quantity > 0;
                const isSelected = selectedPartIds.has(part.id);

                if (editMode) {
                  return (
                    <div
                      key={part.id}
                      className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg border bg-[#121726]/90 border-slate-700/80"
                    >
                      <PartIcon
                        partName={part.name}
                        className={`w-5 h-5 shrink-0 ${
                          inStock ? 'text-amber-300' : 'text-slate-500'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-slate-200 truncate">
                          Whole Weapon
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">{part.id}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={part.quantity <= 0}
                          onClick={() => onAdjustPart(item.key, part.id, -1)}
                          className="w-6 h-6 flex items-center justify-center rounded bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-30 text-rose-200 border border-rose-400/30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-bold tabular-nums text-white">
                          {part.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustPart(item.key, part.id, 1)}
                          className="w-6 h-6 flex items-center justify-center rounded bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={part.id}
                    type="button"
                    disabled={!inStock}
                    onClick={() => onTogglePartClaim(item, part)}
                    title={`${part.id} · ${part.name}: ${part.quantity} in stock`}
                    className={`relative flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg border text-left transition-all ${
                      inStock
                        ? isSelected
                          ? 'bg-indigo-500/25 border-indigo-400 ring-1 ring-indigo-400/50 cursor-pointer'
                          : 'bg-[#121726]/90 border-amber-400/45 hover:border-amber-300 cursor-pointer'
                        : 'bg-[#111521]/70 border-slate-800/90 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <PartIcon
                      partName={part.name}
                      className={`w-5 h-5 shrink-0 ${
                        inStock ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-slate-200 truncate">
                        Whole Weapon
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">{part.id}</div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums ${
                        inStock
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-900/90 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {part.quantity}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {item.parts.map((part) => {
                const inStock = part.quantity > 0;
                const isSelected = selectedPartIds.has(part.id);

                if (editMode) {
                  return (
                    <div
                      key={part.id}
                      title={`${part.id} · ${part.name}`}
                      className={`flex flex-col gap-1 px-2 py-1.5 rounded-lg border ${
                        inStock
                          ? 'bg-[#131929]/95 border-slate-600/70'
                          : 'bg-[#10141f]/85 border-slate-800/90'
                      }`}
                    >
                      <div className="flex items-center gap-1 min-w-0">
                        <PartIcon
                          partName={part.name}
                          className={`w-3.5 h-3.5 shrink-0 ${
                            inStock ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        />
                        <span className="text-[10px] font-medium text-slate-200 truncate">
                          {part.name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          disabled={part.quantity <= 0}
                          onClick={() => onAdjustPart(item.key, part.id, -1)}
                          aria-label={`Decrease ${part.name}`}
                          className="w-5 h-5 flex items-center justify-center rounded bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-25 text-rose-200 border border-rose-400/30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            inStock ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {part.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustPart(item.key, part.id, 1)}
                          aria-label={`Increase ${part.name}`}
                          className="w-5 h-5 flex items-center justify-center rounded bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={part.id}
                    type="button"
                    disabled={!inStock}
                    onClick={() => onTogglePartClaim(item, part)}
                    title={`${part.id} · ${part.name} — ${
                      inStock
                        ? `${part.quantity} in stock (click to ${isSelected ? 'remove' : 'claim'})`
                        : 'Out of stock'
                    }`}
                    className={`relative flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-all ${
                      inStock
                        ? isSelected
                          ? 'bg-indigo-500/25 border-indigo-400 ring-1 ring-indigo-400/60 cursor-pointer'
                          : item.status === 'full-set'
                            ? 'bg-[#18161a]/85 border-amber-500/35 hover:border-amber-300/80 hover:bg-[#221d1a] cursor-pointer'
                            : 'bg-[#131a2a]/90 border-sky-400/35 hover:border-sky-300/75 hover:bg-[#192338] cursor-pointer'
                        : 'bg-[#10141f]/75 border-slate-800/80 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <PartIcon
                      partName={part.name}
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? 'text-indigo-300'
                          : inStock
                            ? item.status === 'full-set'
                              ? 'text-amber-300'
                              : 'text-sky-300'
                            : 'text-slate-500'
                      }`}
                    />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div
                        className={`text-[10.5px] font-medium truncate ${
                          inStock
                            ? 'text-slate-100'
                            : 'text-slate-400 line-through decoration-slate-600'
                        }`}
                      >
                        {part.name}
                      </div>
                      <div className="text-[9px] font-mono text-slate-500">{part.id}</div>
                    </div>

                    {/* Quantity badge (AlecaFrame bottom-right counter style) */}
                    <span
                      className={`shrink-0 min-w-[20px] text-center px-1 py-0.2 rounded text-[10.5px] font-bold tabular-nums ${
                        isSelected
                          ? 'bg-indigo-500 text-white'
                          : inStock
                            ? 'bg-[#0b0f19]/90 text-slate-100 border border-white/15'
                            : 'bg-rose-950/60 text-rose-400/80 border border-rose-500/20'
                      }`}
                    >
                      {part.quantity}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Footer Strip — matching AlecaFrame's Vaulted + Owned/Status bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 mt-1 border-t border-white/8 bg-black/20 text-[11px]">
        <div className="flex items-center gap-2">
          {item.vaulted ? (
            <span
              className="inline-flex items-center gap-1 text-amber-300/90 font-medium"
              title="Vaulted Prime item"
            >
              <VaultedIcon className="w-3.5 h-3.5" />
              <span className="text-[10.5px]">Vaulted</span>
            </span>
          ) : (
            <span className="text-[10.5px] text-slate-500">{item.category}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          {item.status === 'full-set' && (
            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {item.isWholeWeapon
                  ? `${item.fullSets} Available`
                  : `${item.fullSets} Full ${item.fullSets === 1 ? 'Set' : 'Sets'}`}
              </span>
            </span>
          )}

          {item.status === 'partial' && (
            <span
              className="inline-flex items-center gap-1.5 text-sky-300 font-medium truncate"
              title={
                missingNames.length > 0
                  ? `Missing: ${missingNames.join(', ')}`
                  : 'Needs duplicate parts (e.g. 2x Blade/Handle) for a full set'
              }
            >
              <span className="shrink-0 px-1.5 py-0.2 rounded bg-sky-500/15 border border-sky-400/30 text-[10px]">
                {item.ownedPartTypes}/{item.totalPartTypes} parts
              </span>
              <span className="truncate text-[10.5px] text-rose-300/90">
                {missingNames.length === 0
                  ? 'Needs 2× part for set'
                  : `Missing ${
                      missingNames.length === 1 ? missingNames[0] : `${missingNames.length} parts`
                    }`}
              </span>
            </span>
          )}

          {item.status === 'out-of-stock' && (
            <span className="text-slate-500 text-[10.5px]">Out of stock</span>
          )}
        </div>
      </div>
    </article>
  );
};
