import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Crosshair,
  Filter,
  Infinity as InfinityIcon,
  Layers,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Shield,
  Sparkles,
  Star,
  Sword,
  Target,
  Undo2,
  Wind,
  X,
} from 'lucide-react';
import { DEFAULT_INVENTORY_MARKDOWN } from './defaultInventory';
import {
  getDefaultSectionForCategory,
  getNextPartNumber,
  getRequiredPartCount,
  parseInventoryMarkdown,
  parseLedgerUpdatedAt,
  serializeInventoryToMarkdown,
} from './parser';
import type { BankItem, BankPart, ClaimSelection, ItemCategory } from './types';
import { ItemCard } from './components/ItemCard';
import { ImportModal } from './components/ImportModal';
import { AddItemModal } from './components/AddItemModal';
import { ClaimDrawer, MAX_REQUEST_PARTS } from './components/ClaimDrawer';
import { VaultedIcon } from './components/PartIcon';

const STORAGE_INVENTORY_KEY = 'wf_bank_markdown_v2';
const STORAGE_STARS_KEY = 'wf_bank_stars_v1';

type CategoryTab = 'All' | ItemCategory;
type AvailabilityFilter =
  | 'all'
  | 'full-set'
  | 'in-stock'
  | 'partial'
  | 'missing-one'
  | 'out-of-stock';
type SortOption = 'availability' | 'full-sets' | 'name-asc' | 'stock-desc';

const CATEGORY_TABS: Array<{ id: CategoryTab; label: string; icon: React.ReactNode }> = [
  { id: 'All', label: 'All', icon: <InfinityIcon className="w-4 h-4" /> },
  { id: 'Warframe', label: 'Warframe', icon: <Shield className="w-4 h-4" /> },
  { id: 'Primary', label: 'Primary', icon: <Crosshair className="w-4 h-4" /> },
  { id: 'Secondary', label: 'Secondary', icon: <Target className="w-4 h-4" /> },
  { id: 'Melee', label: 'Melee', icon: <Sword className="w-4 h-4" /> },
  { id: 'Archwing', label: 'Archwing', icon: <Wind className="w-4 h-4" /> },
  { id: 'Companion', label: 'Companion', icon: <Sparkles className="w-4 h-4" /> },
];

export default function App() {
  const [markdown, setMarkdown] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_INVENTORY_KEY) || DEFAULT_INVENTORY_MARKDOWN;
    } catch {
      return DEFAULT_INVENTORY_MARKDOWN;
    }
  });

  const [starredKeys, setStarredKeys] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STARS_KEY);
      return saved ? new Set(JSON.parse(saved) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const [activeCategory, setActiveCategory] = useState<CategoryTab>('All');
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [vaultedOnly, setVaultedOnly] = useState(false);
  const [starredOnly, setStarredOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('availability');
  const [showFilters, setShowFilters] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [claims, setClaims] = useState<ClaimSelection[]>([]);
  const [undoSnapshot, setUndoSnapshot] = useState<{ label: string; prevMarkdown: string } | null>(
    null
  );
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  const flashLimitNotice = (msg: string) => {
    setLimitNotice(msg);
    setTimeout(() => {
      setLimitNotice((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STARS_KEY, JSON.stringify(Array.from(starredKeys)));
    } catch {
      // ignore
    }
  }, [starredKeys]);

  const items = useMemo(() => parseInventoryMarkdown(markdown), [markdown]);
  const updatedAt = useMemo(() => parseLedgerUpdatedAt(markdown), [markdown]);
  const nextPartNumber = useMemo(() => getNextPartNumber(items), [items]);

  const persistMarkdown = (nextMd: string, undoLabel?: string) => {
    if (undoLabel) {
      setUndoSnapshot({ label: undoLabel, prevMarkdown: markdown });
    }
    setMarkdown(nextMd);
    try {
      localStorage.setItem(STORAGE_INVENTORY_KEY, nextMd);
    } catch {
      // ignore
    }
  };

  // Summary metrics
  const stats = useMemo(() => {
    const fullSetItems = items.filter((i) => i.status === 'full-set');
    const partialItems = items.filter((i) => i.status === 'partial');
    const missingOneItems = items.filter(
      (i) => !i.isWholeWeapon && i.missingParts.length === 1 && i.ownedPartTypes > 0
    );
    const totalFullSets = items.reduce((sum, i) => sum + i.fullSets, 0);
    const totalPartsInStock = items.reduce((sum, i) => sum + i.totalStock, 0);

    return {
      totalItems: items.length,
      fullSetItemCount: fullSetItems.length,
      totalFullSets,
      partialCount: partialItems.length,
      missingOneCount: missingOneItems.length,
      totalPartsInStock,
    };
  }, [items]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryTab, number> = {
      All: items.length,
      Warframe: 0,
      Primary: 0,
      Secondary: 0,
      Melee: 0,
      Archwing: 0,
      Companion: 0,
    };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = items.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (vaultedOnly && !item.vaulted) return false;
      if (starredOnly && !starredKeys.has(item.key)) return false;

      if (availability === 'full-set' && item.status !== 'full-set') return false;
      if (availability === 'in-stock' && item.totalStock === 0) return false;
      if (availability === 'partial' && item.status !== 'partial') return false;
      if (
        availability === 'missing-one' &&
        (item.isWholeWeapon || item.missingParts.length !== 1 || item.ownedPartTypes === 0)
      ) {
        return false;
      }
      if (availability === 'out-of-stock' && item.status !== 'out-of-stock') return false;

      if (q) {
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesPart = item.parts.some(
          (p) => p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesPart) return false;
      }

      return true;
    });

    const statusRank = { 'full-set': 0, partial: 1, 'out-of-stock': 2 };

    return [...list].sort((a, b) => {
      if (sortBy === 'availability') {
        if (statusRank[a.status] !== statusRank[b.status]) {
          return statusRank[a.status] - statusRank[b.status];
        }
        if (b.fullSets !== a.fullSets) return b.fullSets - a.fullSets;
        const aRatio = a.ownedPartTypes / Math.max(1, a.totalPartTypes);
        const bRatio = b.ownedPartTypes / Math.max(1, b.totalPartTypes);
        if (bRatio !== aRatio) return bRatio - aRatio;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'full-sets') {
        if (b.fullSets !== a.fullSets) return b.fullSets - a.fullSets;
        return b.totalStock - a.totalStock;
      }
      if (sortBy === 'stock-desc') {
        if (b.totalStock !== a.totalStock) return b.totalStock - a.totalStock;
        return a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });
  }, [items, activeCategory, vaultedOnly, starredOnly, starredKeys, availability, search, sortBy]);

  const selectedPartIds = useMemo(() => new Set(claims.map((c) => c.partId)), [claims]);

  const handleToggleStar = (key: string) => {
    setStarredKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleTogglePartClaim = (item: BankItem, part: BankPart) => {
    if (part.quantity <= 0) return;
    setClaims((prev) => {
      if (prev.some((c) => c.partId === part.id)) {
        return prev.filter((c) => c.partId !== part.id);
      }
      const usedSlots = prev.reduce((sum, c) => sum + c.quantity, 0);
      if (usedSlots >= MAX_REQUEST_PARTS) {
        flashLimitNotice(`Monthly limit is ${MAX_REQUEST_PARTS} parts per /request.`);
        return prev;
      }
      const maxAllowed = Math.min(getRequiredPartCount(item.name, part.name), part.quantity);
      return [
        ...prev,
        {
          itemKey: item.key,
          itemName: item.name,
          partId: part.id,
          partName: part.name,
          available: part.quantity,
          quantity: 1,
          maxAllowed,
        },
      ];
    });
  };

  const handleClaimFullSet = (item: BankItem) => {
    if (item.fullSets <= 0) return;
    setClaims((prev) => {
      const allSelected = item.parts.every((p) => prev.some((c) => c.partId === p.id));
      if (allSelected) {
        const idsToRemove = new Set(item.parts.map((p) => p.id));
        return prev.filter((c) => !idsToRemove.has(c.partId));
      }
      const existingIds = new Set(prev.map((c) => c.partId));
      const usedSlots = prev.reduce((sum, c) => sum + c.quantity, 0);

      const toAdd: ClaimSelection[] = item.parts
        .filter((p) => !existingIds.has(p.id))
        .map((p) => {
          const req = getRequiredPartCount(item.name, p.name);
          const maxAllowed = Math.min(req, p.quantity);
          return {
            itemKey: item.key,
            itemName: item.name,
            partId: p.id,
            partName: p.name,
            available: p.quantity,
            quantity: maxAllowed,
            maxAllowed,
          };
        });

      const neededSlots = toAdd.reduce((sum, c) => sum + c.quantity, 0);
      if (usedSlots + neededSlots > MAX_REQUEST_PARTS) {
        flashLimitNotice(
          `Adding ${item.name} (${neededSlots} parts) exceeds the ${MAX_REQUEST_PARTS}-part monthly limit.`
        );
        return prev;
      }

      return [...prev, ...toAdd];
    });
  };

  const handleSetClaimQuantity = (partId: string, nextQty: number) => {
    setClaims((prev) => {
      const target = prev.find((c) => c.partId === partId);
      if (!target) return prev;
      const clamped = Math.max(1, Math.min(target.maxAllowed, nextQty));
      const otherSlots = prev
        .filter((c) => c.partId !== partId)
        .reduce((sum, c) => sum + c.quantity, 0);
      if (otherSlots + clamped > MAX_REQUEST_PARTS) {
        flashLimitNotice(`Monthly limit is ${MAX_REQUEST_PARTS} parts per /request.`);
        return prev;
      }
      return prev.map((c) => (c.partId === partId ? { ...c, quantity: clamped } : c));
    });
  };

  // --- Inventory Add / Remove / Adjust Handlers ---

  const handleAdjustPart = (itemKey: string, partId: string, delta: number) => {
    const nextItems = items.map((item) => {
      if (item.key !== itemKey) return item;
      return {
        ...item,
        parts: item.parts.map((p) =>
          p.id === partId ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p
        ),
      };
    });
    persistMarkdown(serializeInventoryToMarkdown(nextItems));
  };

  const handleAdjustSet = (itemKey: string, delta: number) => {
    const nextItems = items.map((item) => {
      if (item.key !== itemKey) return item;
      return {
        ...item,
        parts: item.parts.map((p) => {
          const step = getRequiredPartCount(item.name, p.name) * delta;
          return { ...p, quantity: Math.max(0, p.quantity + step) };
        }),
      };
    });
    persistMarkdown(serializeInventoryToMarkdown(nextItems));
  };

  const handleRemoveItem = (itemKey: string) => {
    const target = items.find((i) => i.key === itemKey);
    if (!target) return;
    const nextItems = items.filter((i) => i.key !== itemKey);
    const removedPartIds = new Set(target.parts.map((p) => p.id));
    setClaims((prev) => prev.filter((c) => !removedPartIds.has(c.partId)));
    persistMarkdown(serializeInventoryToMarkdown(nextItems), `Removed ${target.name}`);
  };

  const handleAddItem = (payload: {
    name: string;
    category: ItemCategory;
    vaulted: boolean;
    parts: BankPart[];
  }) => {
    const isPrime = payload.name.toLowerCase().includes('prime');
    const section = getDefaultSectionForCategory(payload.category, isPrime);

    const newItem: BankItem = {
      key: `${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${items.length}`,
      name: payload.name,
      category: payload.category,
      section,
      vaulted: payload.vaulted,
      isPrime,
      isWholeWeapon:
        payload.parts.length === 1 && payload.parts[0].name.toLowerCase().includes('whole'),
      parts: payload.parts,
      fullSets: 0,
      totalStock: 0,
      ownedPartTypes: 0,
      totalPartTypes: payload.parts.length,
      missingParts: [],
      status: 'out-of-stock',
    };

    const nextItems = [...items, newItem];
    persistMarkdown(serializeInventoryToMarkdown(nextItems), `Added ${payload.name}`);
  };

  const handleDeductClaimsFromStock = () => {
    if (claims.length === 0) return;
    const deductById = new Map(claims.map((c) => [c.partId, c.quantity]));
    const nextItems = items.map((item) => ({
      ...item,
      parts: item.parts.map((p) => {
        const dec = deductById.get(p.id);
        return dec ? { ...p, quantity: Math.max(0, p.quantity - dec) } : p;
      }),
    }));
    const count = claims.reduce((sum, c) => sum + c.quantity, 0);
    setClaims([]);
    persistMarkdown(
      serializeInventoryToMarkdown(nextItems),
      `Deducted ${count} requested ${count === 1 ? 'part' : 'parts'}`
    );
  };

  const handleSaveMarkdown = (nextMd: string) => {
    setClaims([]);
    persistMarkdown(nextMd, 'Imported ledger');
  };

  const handleResetMarkdown = () => {
    setClaims([]);
    setUndoSnapshot({ label: 'Reset to default ledger', prevMarkdown: markdown });
    setMarkdown(DEFAULT_INVENTORY_MARKDOWN);
    try {
      localStorage.removeItem(STORAGE_INVENTORY_KEY);
    } catch {
      // ignore
    }
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setMarkdown(undoSnapshot.prevMarkdown);
    try {
      localStorage.setItem(STORAGE_INVENTORY_KEY, undoSnapshot.prevMarkdown);
    } catch {
      // ignore
    }
    setUndoSnapshot(null);
  };

  return (
    <div className="min-h-screen bg-[#0e121e] text-slate-100 flex flex-col">
      {/* Top AlecaFrame-Style Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#121726]/95 backdrop-blur-md border-b border-[#222a40]">
        <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Category Tabs */}
          <nav
            className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0"
            aria-label="Categories"
          >
            {CATEGORY_TABS.map((tab) => {
              const count = categoryCounts[tab.id];
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer border ${isActive
                    ? 'bg-[#252242] border-[#6656a3] text-indigo-100 shadow-[0_0_12px_rgba(102,86,163,0.28)]'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                >
                  <span className={isActive ? 'text-indigo-300' : 'text-slate-500'}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  <span
                    className={`ml-0.5 text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${isActive
                      ? 'bg-indigo-400/20 text-indigo-200'
                      : 'bg-slate-800/80 text-slate-500'
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Search + Filters + Edit Stock + Add Item + Import/Export */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search item or #ID..."
                className="w-40 sm:w-52 pl-8 pr-7 py-1.5 rounded-lg bg-[#0d111c] border border-[#262f47] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${showFilters
                ? 'bg-[#1d2438] border-[#3b4768] text-slate-100'
                : 'bg-[#131826] border-[#262f47] text-slate-400 hover:text-slate-200'
                }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Filters</span>
            </button>

            <button
              type="button"
              onClick={() => setEditMode((e) => !e)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${editMode
                ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.22)]'
                : 'bg-[#131826] border-[#262f47] text-slate-300 hover:text-white hover:border-slate-500'
                }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editMode ? 'Done Editing' : 'Edit Stock'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-400/45 text-emerald-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>

            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 transition-colors cursor-pointer"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import / Export</span>
            </button>
          </div>
        </div>

        {/* Edit Mode Banner */}
        {editMode && (
          <div className="border-t border-emerald-500/30 bg-emerald-950/35">
            <div className="max-w-[1600px] mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
              <span>
                <strong>Edit Stock Mode:</strong> Use <strong>− / +</strong> on any part,{' '}
                <strong>− Set / + Set</strong> on cards, or the trash icon to remove an item. All
                changes auto-save and sync to the Markdown ledger.
              </span>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="underline text-emerald-300 hover:text-white cursor-pointer"
              >
                Copy updated Discord ledger →
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Filter & Quick-Stats Ribbon */}
        {showFilters && (
          <div className="border-t border-[#1c2336] bg-[#0f1320]/90">
            <div className="max-w-[1600px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2.5">
              {/* Availability Quick Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${stats.totalItems})` },
                    { id: 'full-set', label: `Full Sets (${stats.fullSetItemCount})` },
                    {
                      id: 'in-stock',
                      label: `In Stock (${stats.fullSetItemCount + stats.partialCount})`,
                    },
                    { id: 'partial', label: `Partial / Missing Parts (${stats.partialCount})` },
                    { id: 'missing-one', label: `1 Part Away (${stats.missingOneCount})` },
                    { id: 'out-of-stock', label: 'Out of Stock' },
                  ] as Array<{ id: AvailabilityFilter; label: string }>
                ).map((pill) => {
                  const active = availability === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setAvailability(pill.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${active
                        ? pill.id === 'full-set'
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200'
                        : 'bg-[#141928] border-[#242c42] text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {/* Toggles & Sort */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVaultedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${vaultedOnly
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-[#141928] border-[#242c42] text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <VaultedIcon className="w-3.5 h-3.5" />
                  <span>Vaulted Only</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStarredOnly((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${starredOnly
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-[#141928] border-[#242c42] text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <Star className="w-3 h-3" fill={starredOnly ? 'currentColor' : 'none'} />
                  <span>Starred</span>
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort items"
                  className="px-2.5 py-1 rounded-md bg-[#141928] border border-[#242c42] text-[11px] text-slate-200 focus:outline-none focus:border-indigo-400 cursor-pointer"
                >
                  <option value="availability">Sort: Available & Full Sets First</option>
                  <option value="full-sets">Sort: Most Full Sets</option>
                  <option value="stock-desc">Sort: Most Parts in Stock</option>
                  <option value="name-asc">Sort: Name (A → Z)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] w-full mx-auto px-4 py-4 flex-1 pb-24">
        {/* Compact KPI Overview Strip */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-[#151a2a] border border-[#232b42] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Full Sets Ready
              </div>
              <div className="text-2xl font-display font-bold text-amber-300 leading-tight mt-0.5">
                {stats.totalFullSets}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">
                  ({stats.fullSetItemCount} items)
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/25">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-xl bg-[#151a2a] border border-[#232b42] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Partial Sets
              </div>
              <div className="text-2xl font-display font-bold text-sky-300 leading-tight mt-0.5">
                {stats.partialCount}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">
                  ({stats.missingOneCount} missing 1 part)
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-400/25">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-xl bg-[#151a2a] border border-[#232b42] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Parts in Bank
              </div>
              <div className="text-2xl font-display font-bold text-emerald-300 leading-tight mt-0.5">
                {stats.totalPartsInStock}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
              <PackageOpen className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-xl bg-[#151a2a] border border-[#232b42] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Showing
              </div>
              <div className="text-2xl font-display font-bold text-slate-100 leading-tight mt-0.5">
                {filteredItems.length}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">
                  of {stats.totalItems} items
                </span>
              </div>
            </div>
            <div className="text-[11px] text-right text-slate-400 leading-snug">
              {updatedAt ? (
                <>
                  <div className="text-slate-300 font-medium">Ledger Updated</div>
                  <div>
                    {updatedAt.toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </>
              ) : (
                <>
                  Click any lit part
                  <br />
                  to build claim list
                </>
              )}
            </div>
          </div>
        </section>

        {/* Card Grid — 1 / 2 / 3 / 4 columns like AlecaFrame */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.key}
                item={item}
                editMode={editMode}
                isStarred={starredKeys.has(item.key)}
                onToggleStar={handleToggleStar}
                selectedPartIds={selectedPartIds}
                onTogglePartClaim={handleTogglePartClaim}
                onClaimFullSet={handleClaimFullSet}
                onAdjustPart={handleAdjustPart}
                onAdjustSet={handleAdjustSet}
                onRemoveItem={handleRemoveItem}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-700/80 bg-[#131826]/60 py-16 px-6 text-center">
            <p className="text-sm font-medium text-slate-300">
              No items match your current filters.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing your search, switching category to All, or adding a new item.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setAvailability('all');
                setVaultedOnly(false);
                setStarredOnly(false);
                setSearch('');
              }}
              className="mt-4 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* Limit Warning Toast */}
      {limitNotice && (
        <div className="fixed top-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-amber-950/95 border border-amber-400/60 shadow-xl text-xs font-medium text-amber-100">
          {limitNotice}
        </div>
      )}

      {/* Undo Toast */}
      {undoSnapshot && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#181f33]/95 backdrop-blur-md border border-slate-600/80 shadow-xl text-xs text-slate-100">
          <span>{undoSnapshot.label}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
          >
            <Undo2 className="w-3 h-3" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoSnapshot(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Claim List / Request Builder Drawer */}
      <ClaimDrawer
        selections={claims}
        onRemove={(partId) => setClaims((prev) => prev.filter((c) => c.partId !== partId))}
        onSetQuantity={handleSetClaimQuantity}
        onClear={() => setClaims([])}
        onDeductFromStock={handleDeductClaimsFromStock}
      />

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={addOpen}
        nextPartNumber={nextPartNumber}
        onClose={() => setAddOpen(false)}
        onAdd={handleAddItem}
      />

      {/* Paste / Export Inventory Modal */}
      <ImportModal
        isOpen={importOpen}
        currentMarkdown={markdown}
        onClose={() => setImportOpen(false)}
        onSave={handleSaveMarkdown}
        onReset={handleResetMarkdown}
      />
    </div>
  );
}
