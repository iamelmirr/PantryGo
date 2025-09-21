import { useState, useEffect } from 'react';
import { PantryItem, PANTRY_CATEGORIES, PANTRY_UNITS } from '../../types/pantry';
import { usePantryStore } from '../../stores/pantryStore';
import { useToast } from '../ui/Toast';
import { BarcodeScanner } from '../barcode/BarcodeScanner';
import { ProductInfo } from '../../services/openFoodFacts';

interface PantryItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: PantryItem | null;
}

export const PantryItemModal: React.FC<PantryItemModalProps> = ({ 
  isOpen, 
  onClose, 
  item 
}) => {
  const { addItem, updateItem, loading } = usePantryStore();
  const { success, error } = useToast();
  const [showScanner, setShowScanner] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    quantity: 1,
    unit: 'kom',
    category: '',
    location: 'PANTRY' as 'PANTRY' | 'FRIDGE' | 'FREEZER',
    expiryDate: '',
    barcode: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category || '',
        location: item.location,
        expiryDate: item.expiryDate ? item.expiryDate.toISOString().split('T')[0] : '',
        barcode: item.barcode || '',
        notes: item.notes || ''
      });
    } else {
      setFormData({
        name: '',
        quantity: 1,
        unit: 'kom',
        category: '',
        location: 'PANTRY',
        expiryDate: '',
        barcode: '',
        notes: ''
      });
    }
    setErrors({});
  }, [item, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Naziv je obavezan';
    }

    if (formData.quantity <= 0) {
      newErrors.quantity = 'Količina mora biti veća od nule';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const itemData = {
        name: formData.name.trim(),
        quantity: formData.quantity,
        unit: formData.unit,
        category: formData.category || undefined,
        location: formData.location,
        expiryDate: formData.expiryDate ? new Date(formData.expiryDate) : undefined,
        barcode: formData.barcode || undefined,
        notes: formData.notes || undefined
      };

      if (item) {
        await updateItem(item.id, itemData);
        success(`"${formData.name}" je uspješno ažurirana`);
      } else {
        await addItem(itemData);
        success(`"${formData.name}" je uspješno dodana u smočnicu`);
      }

      onClose();
    } catch (err) {
      console.error('Error saving item:', err);
      error(item ? 'Greška pri ažuriranju namirnice' : 'Greška pri dodavanju namirnice');
    }
  };

  const handleProductFound = (product: ProductInfo, barcode: string) => {
    setFormData(prev => ({
      ...prev,
      name: product.name,
      category: product.category || prev.category,
      barcode: barcode,
      notes: product.brand ? `Marka: ${product.brand}` : prev.notes
    }));
  };

  const handleBarcodeScann = () => {
    setShowScanner(true);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />
        
        <div className="relative inline-block w-full max-w-lg p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {item ? 'Uredi namirnicu' : 'Dodaj novu namirnicu'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Naziv <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Naziv namirnice"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Quantity and Unit */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Količina <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                  className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.quantity ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jedinica
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {PANTRY_UNITS.map(unit => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category and Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategorija
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Odaberite kategoriju</option>
                  {PANTRY_CATEGORIES.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lokacija
                </label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="PANTRY">🏪 Smočnica</option>
                  <option value="FRIDGE">🧊 Hladnjak</option>
                  <option value="FREEZER">❄️ Zamrzivač</option>
                </select>
              </div>
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Datum isteka
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Barcode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Barkod
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Unesite barkod ručno"
                />
                <button
                  type="button"
                  onClick={handleBarcodeScann}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  📷 Skeniraj
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bilješke
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Dodatne informacije..."
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Odustani
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Spremam...' : (item ? 'Spremi promjene' : 'Dodaj namirnicu')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    {/* Barcode Scanner */}
    <BarcodeScanner
      isOpen={showScanner}
      onClose={() => setShowScanner(false)}
      onProductFound={handleProductFound}
    />
  </>
  );
};