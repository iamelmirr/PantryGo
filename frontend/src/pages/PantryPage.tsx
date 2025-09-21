import { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { usePantryStore } from '../stores/pantryStore';
import { PantryItem } from '../types/pantry';
import { PantryItemCard } from '../components/pantry/PantryItemCard';
import { PantryFilters } from '../components/pantry/PantryFilters';
import { PantryItemModal } from '../components/pantry/PantryItemModal';
import { PantryItemSkeleton, SkeletonGrid, EmptyState } from '../components/ui/Loading';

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

  if (loading && filteredItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Smočnica</h1>
          <PantryFilters />
        </div>
        <SkeletonGrid 
          count={6}
          SkeletonComponent={PantryItemSkeleton}
          className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        />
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
        <EmptyState
          icon={<Package className="w-12 h-12" />}
          title="Vaša smočnica je prazna"
          description="Počnite dodavanjem namirnica koje imate u kući. Pratite zalihe i generirajte recepte na osnovu dostupnih namirnica."
          action={{
            label: "Dodaj prvu namirnicu",
            onClick: handleAddItem
          }}
        />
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