export interface PantryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  barcode?: string;
  expiryDate?: Date;
  category?: string;
  location: 'FRIDGE' | 'FREEZER' | 'PANTRY';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export interface PantryFilters {
  search: string;
  location: string;
  category: string;
  expiryStatus: 'all' | 'expiring' | 'expired';
}

export interface PantrySortOptions {
  field: 'name' | 'expiryDate' | 'createdAt' | 'quantity';
  direction: 'asc' | 'desc';
}

export const PANTRY_CATEGORIES = [
  'Voće',
  'Povrće',
  'Meso i riba',
  'Mliječni proizvodi',
  'Žitarice i brašno',
  'Začini',
  'Napitci',
  'Ostalo'
];

export const PANTRY_UNITS = [
  'kom',
  'kg',
  'g',
  'l',
  'ml',
  'paket',
  'konzerva',
  'vreća'
];