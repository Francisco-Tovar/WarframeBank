import type { BankItem, BankPart, ItemCategory, StockStatus } from './types';

const KNOWN_CATEGORIES: Record<string, ItemCategory> = {
  // Primary Weapons
  'acceltra prime': 'Primary',
  'afentis prime': 'Primary',
  'alternox prime': 'Primary',
  'astilla prime': 'Primary',
  'baza prime': 'Primary',
  'boar prime': 'Primary',
  'boltor prime': 'Primary',
  'braton prime': 'Primary',
  'braton vandal': 'Primary',
  'burston prime': 'Primary',
  'carmine penta': 'Primary',
  'cedo prime': 'Primary',
  'cernos prime': 'Primary',
  'corinth prime': 'Primary',
  'daikyu prime': 'Primary',
  'dera vandal': 'Primary',
  'fulmin prime': 'Primary',
  'glaxion vandal': 'Primary',
  'gorgon wraith': 'Primary',
  'ignis wraith': 'Primary',
  'karak wraith': 'Primary',
  'latron prime': 'Primary',
  'latron wraith': 'Primary',
  'nagantaka prime': 'Primary',
  'opticor vandal': 'Primary',
  'panthera prime': 'Primary',
  'paris prime': 'Primary',
  'perigale prime': 'Primary',
  'phantasma prime': 'Primary',
  'prisma gorgon': 'Primary',
  'prisma grakata': 'Primary',
  'prisma grinlok': 'Primary',
  'prisma lenz': 'Primary',
  'prisma tetra': 'Primary',
  'quanta vandal': 'Primary',
  'rakta cernos': 'Primary',
  'rubico prime': 'Primary',
  'sancti tigris': 'Primary',
  'scourge prime': 'Primary',
  'secura penta': 'Primary',
  'snipetron vandal': 'Primary',
  'soma prime': 'Primary',
  'steflos prime': 'Primary',
  'stradavar prime': 'Primary',
  'strun prime': 'Primary',
  'strun wraith': 'Primary',
  'supra vandal': 'Primary',
  'sybaris prime': 'Primary',
  'synoid simulor': 'Primary',
  'telos boltor': 'Primary',
  'tenora prime': 'Primary',
  'tiberon prime': 'Primary',
  'tigris prime': 'Primary',
  'trumna prime': 'Primary',
  'vadarya prime': 'Primary',
  'vaykor hek': 'Primary',
  'vectis prime': 'Primary',
  'vulkar wraith': 'Primary',
  'zhuge prime': 'Primary',

  // Secondary Weapons
  'afuris prime': 'Secondary',
  'akarius prime': 'Secondary',
  'akbolto prime': 'Secondary',
  'akbronco prime': 'Secondary',
  'akjagara prime': 'Secondary',
  'aklex prime': 'Secondary',
  'akmagnus prime': 'Secondary',
  'aksomati prime': 'Secondary',
  'akstiletto prime': 'Secondary',
  'akvasto prime': 'Secondary',
  'athodai prime': 'Secondary',
  'ballistica prime': 'Secondary',
  'bronco prime': 'Secondary',
  'epitaph prime': 'Secondary',
  'euphona prime': 'Secondary',
  'furis wraith': 'Secondary',
  'hikou prime': 'Secondary',
  'hystrix prime': 'Secondary',
  'knell prime': 'Secondary',
  'kompressa prime': 'Secondary',
  'lato vandal': 'Secondary',
  'lex prime': 'Secondary',
  'magnus prime': 'Secondary',
  'mara detron': 'Secondary',
  'pandero prime': 'Secondary',
  'prisma angstrum': 'Secondary',
  'prisma twin gremlins': 'Secondary',
  'pyrana prime': 'Secondary',
  'rakta ballistica': 'Secondary',
  'sancti castanas': 'Secondary',
  'secura dual cestra': 'Secondary',
  'sicarus prime': 'Secondary',
  'spectra vandal': 'Secondary',
  'spira prime': 'Secondary',
  'synoid gammacor': 'Secondary',
  'telos akbolto': 'Secondary',
  'twin vipers wraith': 'Secondary',
  'vasto prime': 'Secondary',
  'vaykor marelok': 'Secondary',
  'velox prime': 'Secondary',
  'viper wraith': 'Secondary',
  'zakti prime': 'Secondary',
  'zylok prime': 'Secondary',

  // Melee Weapons
  'ankyros prime': 'Melee',
  'bo prime': 'Melee',
  'ceti lacera': 'Melee',
  'cobra & crane prime': 'Melee',
  'corufell prime': 'Melee',
  'dakra prime': 'Melee',
  'destreza prime': 'Melee',
  'dual kamas prime': 'Melee',
  'dual keres prime': 'Melee',
  'dual zoren prime': 'Melee',
  'fang prime': 'Melee',
  'fragor prime': 'Melee',
  'furax wraith': 'Melee',
  'galatine prime': 'Melee',
  'glaive prime': 'Melee',
  'gram prime': 'Melee',
  'guandao prime': 'Melee',
  'gunsen prime': 'Melee',
  'halikar wraith': 'Melee',
  'hespar': 'Melee',
  'karyst prime': 'Melee',
  'kestrel prime': 'Melee',
  'kogake prime': 'Melee',
  'kronen prime': 'Melee',
  'machete wraith': 'Melee',
  'masseter prime': 'Melee',
  'nami skyla prime': 'Melee',
  'nikana prime': 'Melee',
  'ninkondi prime': 'Melee',
  'okina prime': 'Melee',
  'orthos prime': 'Melee',
  'pangolin prime': 'Melee',
  'prisma dual cleavers': 'Melee',
  'prisma machete': 'Melee',
  'prisma obex': 'Melee',
  'prisma ohma': 'Melee',
  'prisma skana': 'Melee',
  'prova vandal': 'Melee',
  'quassus prime': 'Melee',
  'rakta dark dagger': 'Melee',
  'reaper prime': 'Melee',
  'redeemer prime': 'Melee',
  'sancti magistar': 'Melee',
  'sarofang prime': 'Melee',
  'scindo prime': 'Melee',
  'secura lecta': 'Melee',
  'sheev': 'Melee',
  'silva & aegis prime': 'Melee',
  'synoid heliocor': 'Melee',
  'tatsu prime': 'Melee',
  'tekko prime': 'Melee',
  'telos boltace': 'Melee',
  'tipedo prime': 'Melee',
  'vaykor sydon': 'Melee',
  'venato prime': 'Melee',
  'venka prime': 'Melee',
  'volnus prime': 'Melee',

  // Archwing & Arch-Weapons
  'amesha': 'Archwing',
  'corvas prime': 'Archwing',
  'elytron': 'Archwing',
  'imperator vandal': 'Archwing',
  'itzal': 'Archwing',
  'larkspur prime': 'Archwing',
  'odonata prime': 'Archwing',
  'prisma dual decurions': 'Archwing',
  'prisma veritux': 'Archwing',

  // Companions & Sentinel Weapons
  'carrier prime': 'Companion',
  'dethcube prime': 'Companion',
  'helios prime': 'Companion',
  'kavasa prime': 'Companion',
  'nautilus prime': 'Companion',
  'prisma burst laser': 'Companion',
  'prisma shade': 'Companion',
  'shade prime': 'Companion',
  'wyrm prime': 'Companion',
};

// Warframe items that require 2x of specific parts per full set
const DUAL_PART_REQUIREMENTS: Record<string, string[]> = {
  'afuris prime': ['barrel', 'receiver'],
  'akarius prime': ['barrel', 'receiver'],
  'akbolto prime': ['barrel', 'receiver'],
  'akjagara prime': ['barrel', 'receiver'],
  'aksomati prime': ['barrel', 'receiver'],
  'akstiletto prime': ['barrel', 'receiver'],
  'ankyros prime': ['blade', 'gauntlet'],
  'bo prime': ['ornament'],
  'dual kamas prime': ['blade', 'handle'],
  'dual keres prime': ['blade', 'handle'],
  'dual zoren prime': ['blade', 'handle'],
  'fang prime': ['blade', 'handle'],
  'glaive prime': ['blade'],
  'gunsen prime': ['blade'],
  'hikou prime': ['pouch', 'stars'],
  'kogake prime': ['boot', 'gauntlet'],
  'kronen prime': ['blade', 'handle'],
  'nami skyla prime': ['blade', 'handle'],
  'ninkondi prime': ['handle'],
  'okina prime': ['blade', 'handle'],
  'orthos prime': ['blade'],
  'spira prime': ['blade', 'pouch'],
  'tekko prime': ['blade', 'gauntlet'],
  'tipedo prime': ['ornament'],
  'venka prime': ['blades', 'gauntlet'],
};

export function getRequiredPartCount(itemName: string, partName: string): number {
  const reqs = DUAL_PART_REQUIREMENTS[itemName.trim().toLowerCase()];
  if (!reqs) return 1;
  return reqs.includes(partName.trim().toLowerCase()) ? 2 : 1;
}

export function calculateFullSets(itemName: string, parts: BankPart[]): number {
  if (parts.length === 0) return 0;
  if (parts.length === 1 && parts[0].name.toLowerCase().includes('whole')) {
    return parts[0].quantity;
  }
  return Math.min(
    ...parts.map((p) => Math.floor(p.quantity / getRequiredPartCount(itemName, p.name)))
  );
}

export function getDefaultSectionForCategory(category: ItemCategory, isPrime: boolean): string {
  if (category === 'Warframe') return 'Warframe parts';
  if (category === 'Companion' || category === 'Archwing') return 'Companion & Archwing parts';
  return isPrime ? 'Weapon parts' : 'Other Weapons';
}

function inferCategory(name: string, section: string, parts: BankPart[]): ItemCategory {
  const lowerName = name.toLowerCase().trim();
  if (KNOWN_CATEGORIES[lowerName]) {
    return KNOWN_CATEGORIES[lowerName];
  }

  const lowerSection = section.toLowerCase();
  if (lowerSection.includes('warframe')) return 'Warframe';

  const partNames = parts.map((p) => p.name.toLowerCase());

  if (partNames.some((p) => p.includes('neuroptics') || p.includes('chassis'))) {
    return 'Warframe';
  }
  if (partNames.some((p) => p.includes('wings') || p.includes('harness'))) {
    return 'Archwing';
  }
  if (
    partNames.some(
      (p) =>
        p.includes('carapace') ||
        p.includes('cerebrum') ||
        p.includes('band') ||
        p.includes('buckle')
    )
  ) {
    return 'Companion';
  }
  if (
    partNames.some(
      (p) =>
        p.includes('blade') ||
        p.includes('handle') ||
        p.includes('hilt') ||
        p.includes('gauntlet') ||
        p.includes('guard') ||
        p.includes('ornament') ||
        p.includes('boot') ||
        p.includes('head') ||
        p.includes('disc') ||
        p.includes('chain')
    )
  ) {
    return 'Melee';
  }
  if (partNames.some((p) => p.includes('link') || p.includes('pouch') || p.includes('stars'))) {
    return 'Secondary';
  }

  if (lowerSection.includes('primary')) return 'Primary';
  if (lowerSection.includes('secondary')) return 'Secondary';
  if (lowerSection.includes('melee')) return 'Melee';
  if (lowerSection.includes('archwing') && !lowerSection.includes('companion')) return 'Archwing';
  if (lowerSection.includes('companion')) return 'Companion';

  return 'Primary';
}

export function parseLedgerUpdatedAt(markdown: string): Date | null {
  const match = markdown.match(/<t:(\d+)(?::[a-zA-Z])?>/);
  if (!match) return null;
  const unixSec = parseInt(match[1], 10);
  if (!Number.isFinite(unixSec)) return null;
  return new Date(unixSec * 1000);
}

export function parseInventoryMarkdown(markdown: string): BankItem[] {
  const lines = markdown.split(/\r?\n/);
  const items: BankItem[] = [];

  const hasExplicitFullSetAnnotations = /\d+\s+full\s+sets?/i.test(markdown);

  let currentSection = 'Weapons & Special';
  let currentItem: {
    name: string;
    section: string;
    vaulted: boolean;
    declaredFullSets?: number;
    parts: BankPart[];
  } | null = null;

  const flushCurrent = () => {
    if (!currentItem || currentItem.parts.length === 0) return;

    const parts = currentItem.parts;
    const totalStock = parts.reduce((sum, p) => sum + p.quantity, 0);
    const ownedPartTypes = parts.filter((p) => p.quantity > 0).length;
    const totalPartTypes = parts.length;
    const missingParts = parts.filter((p) => p.quantity === 0);
    const isWholeWeapon =
      parts.length === 1 && parts[0].name.toLowerCase().includes('whole');

    const calculatedFullSets = calculateFullSets(currentItem.name, parts);

    let fullSets = 0;
    if (isWholeWeapon) {
      fullSets = parts[0].quantity;
    } else if (currentItem.declaredFullSets !== undefined) {
      fullSets = currentItem.declaredFullSets;
    } else if (!hasExplicitFullSetAnnotations) {
      fullSets = calculatedFullSets;
    } else {
      fullSets = 0;
    }

    let status: StockStatus = 'out-of-stock';
    if (fullSets > 0) {
      status = 'full-set';
    } else if (totalStock > 0) {
      status = 'partial';
    }

    const category = inferCategory(currentItem.name, currentItem.section, parts);

    items.push({
      key: `${currentItem.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${items.length}`,
      name: currentItem.name,
      category,
      section: currentItem.section,
      vaulted: currentItem.vaulted,
      isPrime: currentItem.name.toLowerCase().includes('prime'),
      isWholeWeapon,
      parts,
      fullSets,
      totalStock,
      ownedPartTypes,
      totalPartTypes,
      missingParts,
      status,
    });

    currentItem = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Section heading: ## Warframe parts (1513 in stock)
    const sectionMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (sectionMatch) {
      flushCurrent();
      currentSection = sectionMatch[1].replace(/\s*\(\d+\s+in\s+stock\)\s*$/i, '').trim();
      continue;
    }

    // Item heading: **Helios Prime** (Vaulted) · 1 full set
    const itemMatch = line.match(/^\*\*(.+?)\*\*(.*)$/);
    if (itemMatch) {
      flushCurrent();
      const name = itemMatch[1].trim();
      const meta = itemMatch[2] || '';
      const vaulted = /\(vaulted\)/i.test(meta);
      const fullSetMatch = meta.match(/(\d+)\s+full\s+sets?/i);
      const declaredFullSets = fullSetMatch ? parseInt(fullSetMatch[1], 10) : undefined;

      currentItem = {
        name,
        section: currentSection,
        vaulted,
        declaredFullSets,
        parts: [],
      };
      continue;
    }

    // Part line: - `#572` Blueprint: **1**  OR  - #572 Blueprint: 0
    const partMatch = line.match(
      /^[-*]\s+`?(#\d+)`?\s+(.+?):\s*\*{0,2}(\d+)\*{0,2}\s*$/
    );
    if (partMatch && currentItem) {
      currentItem.parts.push({
        id: partMatch[1],
        name: partMatch[2].trim(),
        quantity: parseInt(partMatch[3], 10),
      });
    }
  }

  flushCurrent();
  return items;
}

export function getNextPartNumber(items: BankItem[]): number {
  let maxId = 0;
  for (const item of items) {
    for (const part of item.parts) {
      const num = parseInt(part.id.replace(/^#/, ''), 10);
      if (Number.isFinite(num) && num > maxId) maxId = num;
    }
  }
  return maxId + 1;
}

export function serializeInventoryToMarkdown(
  items: BankItem[],
  updatedAt: Date = new Date()
): string {
  const unixSec = Math.floor(updatedAt.getTime() / 1000);
  const lines: string[] = [`📦 **Bank ledger** (updated <t:${unixSec}:R>)`, ''];

  // Preserve section order while grouping items by section
  const sectionOrder: string[] = [];
  const grouped = new Map<string, BankItem[]>();

  for (const item of items) {
    if (!grouped.has(item.section)) {
      sectionOrder.push(item.section);
      grouped.set(item.section, []);
    }
    grouped.get(item.section)!.push(item);
  }

  for (const section of sectionOrder) {
    const sectionItems = grouped.get(section)!;
    const sectionStock = sectionItems.reduce(
      (sum, item) => sum + item.parts.reduce((s, p) => s + p.quantity, 0),
      0
    );

    lines.push(`## ${section} (${sectionStock} in stock)`, '');

    for (const item of sectionItems) {
      const fullSets = calculateFullSets(item.name, item.parts);
      const isWholeWeapon =
        item.parts.length === 1 && item.parts[0].name.toLowerCase().includes('whole');

      let header = `**${item.name}**`;
      if (item.vaulted) header += ' (Vaulted)';
      if (!isWholeWeapon && fullSets > 0) {
        header += ` · ${fullSets} full ${fullSets === 1 ? 'set' : 'sets'}`;
      }
      lines.push(header);

      for (const part of item.parts) {
        const qtyStr = part.quantity > 0 ? `**${part.quantity}**` : '0';
        lines.push(`- \`${part.id}\` ${part.name}: ${qtyStr}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}
