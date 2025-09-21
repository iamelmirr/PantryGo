import { useState, useEffect } from 'react';
import { usePantryStore } from '../stores/pantryStore';
import { PantryItem } from '../types/pantry';
import { PantryItemCard } from '../components/pantry/PantryItemCard';
import { PantryFilters } from '../components/pantry/PantryFilters';
import { PantryItemModal } from '../components/pantry/PantryItemModal';

export const PantryPage = () => {
  const { 
    loading, 
    error, 
    fetchItems, 
    getFilteredAndSortedItems, 
    clearError 
  } = usePantryStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  const filteredItems = getFilteredAndSortedItems();

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleAddItem = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item: PantryItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const getEmptyStateMessage = () => {
    if (filteredItems.length === 0 && !loading) {
      return 'Nema namirnica koje odgovaraju filtrima.';
    }
    return 'Vaša smočnica je prazna. Dodajte prve namirnice!';
  };

  if (loading && filteredItems.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Učitavam namirnice...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Smočnica</h1>
          <p className="text-gray-600 mt-1">
            Upravljajte namirnicama u vašoj smočnici
            {filteredItems.length > 0 && ` (${filteredItems.length} ${filteredItems.length === 1 ? 'stavka' : 'stavki'})`}
          </p>
        </div>
        <button
          onClick={handleAddItem}
          className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Dodaj namirnicu</span>
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <svg className="w-5 h-5 text-red-400 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex-1">
            <p className="text-red-800 font-medium">Greška</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
          <button
            onClick={clearError}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Filters */}
      <PantryFilters />

      {/* Items grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🏪</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {getEmptyStateMessage()}
          </h3>
          <p className="text-gray-600 mb-6">
            Počnite dodavanjem namirnica koje imate u kući.
          </p>
          <button
            onClick={handleAddItem}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
          >
            Dodaj prvu namirnicu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <PantryItemCard 
              key={item.id} 
              item={item} 
              onEdit={handleEditItem}
            />
          ))}
        </div>
      )}

      {/* Loading overlay for updates */}
      {loading && filteredItems.length > 0 && (
        <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-3 flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
          <span className="text-sm text-gray-600">Ažuriranje...</span>
        </div>
      )}

      {/* Add/Edit Item Modal */}
      <PantryItemModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        item={editingItem}
      />
    </div>
  );
};