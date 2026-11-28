export type ItemCategory =
  | 'Warframe'
  | 'Primary'
  | 'Secondary'
  | 'Melee'
  | 'Archwing'
  | 'Companion';

export interface BankPart {
  id: string; // e.g. "#572"
  name: string; // e.g. "Blueprint", "Carapace", "Whole weapon"
  quantity: number;
}

export type StockStatus = 'full-set' | 'partial' | 'out-of-stock';

export interface BankItem {
  key: string;
  name: string;
  category: ItemCategory;
  section: string;
  vaulted: boolean;
  isPrime: boolean;
  isWholeWeapon: boolean;
  parts: BankPart[];
  fullSets: number;
  totalStock: number;
  ownedPartTypes: number;
  totalPartTypes: number;
  missingParts: BankPart[];
  status: StockStatus;
}

export interface ClaimSelection {
  itemKey: string;
  itemName: string;
  partId: string;
  partName: string;
  available: number;
  quantity: number; // 1, or 2 for dual-part recipes
  maxAllowed: number; // 1 or 2 based on recipe & stock
}
