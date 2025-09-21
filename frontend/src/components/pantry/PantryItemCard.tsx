import { useState } from 'react';
import { PantryItem } from '../../types/pantry';
import { usePantryStore } from '../../stores/pantryStore';
import { useToast } from '../ui/Toast';

interface PantryItemCardProps {
  item: PantryItem;
  onEdit: (item: PantryItem) => void;
}

export const PantryItemCard: React.FC<PantryItemCardProps> = ({ item, onEdit }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { deleteItem } = usePantryStore();
  const { success, error } = useToast();

  const handleDelete = async () => {
    if (window.confirm(`Jeste li sigurni da želite obrisati "${item.name}"?`)) {
      setIsDeleting(true);
      try {
        await deleteItem(item.id);
        success(`"${item.name}" je uspješno obrisana iz smočnice`);
      } catch (err) {
        error('Greška pri brisanju namirnice. Pokušajte ponovo.');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const getExpiryStatus = () => {
    if (!item.expiryDate) return null;
    
    const now = new Date();
    const expiry = new Date(item.expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { status: 'expired', text: 'Isteklo', color: 'text-red-600 bg-red-50' };
    } else if (daysUntilExpiry <= 3) {
      return { status: 'critical', text: `${daysUntilExpiry} dan${daysUntilExpiry === 1 ? '' : 'a'}`, color: 'text-orange-600 bg-orange-50' };
    } else if (daysUntilExpiry <= 7) {
      return { status: 'warning', text: `${daysUntilExpiry} dana`, color: 'text-yellow-600 bg-yellow-50' };
    }
    
    return { status: 'good', text: `${daysUntilExpiry} dana`, color: 'text-green-600 bg-green-50' };
  };

  const getLocationIcon = () => {
    switch (item.location) {
      case 'FRIDGE':
        return '🧊';
      case 'FREEZER':
        return '❄️';
      case 'PANTRY':
        return '🏪';
      default:
        return '📦';
    }
  };

  const getLocationText = () => {
    switch (item.location) {
      case 'FRIDGE':
        return 'Hladnjak';
      case 'FREEZER':
        return 'Zamrzivač';
      case 'PANTRY':
        return 'Smočnica';
      default:
        return 'Nepoznato';
    }
  };

  const expiryStatus = getExpiryStatus();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200 touch-manipulation active:scale-95">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 text-lg">{item.name}</h3>
        <div className="flex space-x-1">
          <button
            onClick={() => onEdit(item)}
            className="text-gray-400 hover:text-blue-600 transition-colors p-1"
            title="Uredi"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-gray-400 hover:text-red-600 transition-colors p-1 disabled:opacity-50"
            title="Obriši"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {item.quantity} {item.unit}
          </span>
          <div className="flex items-center text-sm text-gray-500">
            <span className="mr-1">{getLocationIcon()}</span>
            <span>{getLocationText()}</span>
          </div>
        </div>

        {item.category && (
          <div className="inline-block">
            <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
              {item.category}
            </span>
          </div>
        )}

        {expiryStatus && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Istječe:</span>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${expiryStatus.color}`}>
              {expiryStatus.text}
            </span>
          </div>
        )}

        {item.notes && (
          <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
            {item.notes}
          </div>
        )}

        {item.barcode && (
          <div className="text-xs text-gray-400 font-mono">
            Barkod: {item.barcode}
          </div>
        )}
      </div>
    </div>
  );
};