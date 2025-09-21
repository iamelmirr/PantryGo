import { create } from 'zustand';
import { PantryItem, PantryFilters, PantrySortOptions } from '../types/pantry';

interface PantryStore {
  items: PantryItem[];
  loading: boolean;
  error: string | null;
  filters: PantryFilters;
  sortOptions: PantrySortOptions;
  
  // Actions
  fetchItems: () => Promise<void>;
  addItem: (item: Omit<PantryItem, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => Promise<void>;
  updateItem: (id: string, updates: Partial<PantryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  
  // Filters and sorting
  setFilters: (filters: Partial<PantryFilters>) => void;
  setSortOptions: (sortOptions: PantrySortOptions) => void;
  getFilteredAndSortedItems: () => PantryItem[];
  
  // Utility
  clearError: () => void;
  reset: () => void;
}

const initialFilters: PantryFilters = {
  search: '',
  location: 'all',
  category: 'all',
  expiryStatus: 'all'
};

const initialSortOptions: PantrySortOptions = {
  field: 'name',
  direction: 'asc'
};

export const usePantryStore = create<PantryStore>((set, get) => ({
  items: [],
  loading: false,
  error: null,
  filters: initialFilters,
  sortOptions: initialSortOptions,

  fetchItems: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/pantry', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch pantry items');
      }

      const data = await response.json();
      set({ 
        items: data.items.map((item: any) => ({
          ...item,
          expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt)
        })),
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch items', 
        loading: false 
      });
    }
  },

  addItem: async (newItem) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/pantry', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...newItem,
          expiryDate: newItem.expiryDate?.toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to add pantry item');
      }

      const data = await response.json();
      const addedItem = {
        ...data.item,
        expiryDate: data.item.expiryDate ? new Date(data.item.expiryDate) : undefined,
        createdAt: new Date(data.item.createdAt),
        updatedAt: new Date(data.item.updatedAt)
      };

      set(state => ({ 
        items: [...state.items, addedItem],
        loading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add item', 
        loading: false 
      });
    }
  },

  updateItem: async (id, updates) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/pantry/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...updates,
          expiryDate: updates.expiryDate?.toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update pantry item');
      }

      const data = await response.json();
      const updatedItem = {
        ...data.item,
        expiryDate: data.item.expiryDate ? new Date(data.item.expiryDate) : undefined,
        createdAt: new Date(data.item.createdAt),
        updatedAt: new Date(data.item.updatedAt)
      };

      set(state => ({
        items: state.items.map(item => 
          item.id === id ? updatedItem : item
        ),
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update item', 
        loading: false 
      });
    }
  },

  deleteItem: async (id) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/pantry/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete pantry item');
      }

      set(state => ({
        items: state.items.filter(item => item.id !== id),
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete item', 
        loading: false 
      });
    }
  },

  setFilters: (newFilters) => {
    set(state => ({
      filters: { ...state.filters, ...newFilters }
    }));
  },

  setSortOptions: (sortOptions) => {
    set({ sortOptions });
  },

  getFilteredAndSortedItems: () => {
    const { items, filters, sortOptions } = get();
    
    let filteredItems = items.filter(item => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (!item.name.toLowerCase().includes(searchLower) &&
            !item.category?.toLowerCase().includes(searchLower)) {
          return false;
        }
      }

      // Location filter
      if (filters.location !== 'all' && item.location !== filters.location) {
        return false;
      }

      // Category filter
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }

      // Expiry status filter
      if (filters.expiryStatus !== 'all' && item.expiryDate) {
        const now = new Date();
        const expiry = new Date(item.expiryDate);
        const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (filters.expiryStatus === 'expired' && daysUntilExpiry >= 0) {
          return false;
        }
        if (filters.expiryStatus === 'expiring' && (daysUntilExpiry < 0 || daysUntilExpiry > 7)) {
          return false;
        }
      }

      return true;
    });

    // Sort items
    filteredItems.sort((a, b) => {
      const { field, direction } = sortOptions;
      let aValue: any, bValue: any;

      switch (field) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'expiryDate':
          aValue = a.expiryDate ? a.expiryDate.getTime() : Infinity;
          bValue = b.expiryDate ? b.expiryDate.getTime() : Infinity;
          break;
        case 'createdAt':
          aValue = a.createdAt.getTime();
          bValue = b.createdAt.getTime();
          break;
        case 'quantity':
          aValue = a.quantity;
          bValue = b.quantity;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filteredItems;
  },

  clearError: () => set({ error: null }),

  reset: () => set({
    items: [],
    loading: false,
    error: null,
    filters: initialFilters,
    sortOptions: initialSortOptions
  })
}));