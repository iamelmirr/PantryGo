import React, { useState } from 'react';

export interface PantryItem {
  name: string;
  category: string;
  selected: boolean;
}

interface InitialPantryStepProps {
  onNext: () => void;
  onBack: () => void;
  onPantryItemsChange: (items: PantryItem[]) => void;
}

const initialPantryCategories = {
  'Osnovne namirnice': [
    'Brašno', 'Šećer', 'Sol', 'Papar', 'Ulje', 'Ocat', 'Riža', 'Tjestenina'
  ],
  'Povrće': [
    'Luk', 'Češnjak', 'Mrkva', 'Krumpir', 'Rajčice', 'Paprika', 'Krastavac'
  ],
  'Meso i riba': [
    'Piletina', 'Govedina', 'Svinjska', 'Losos', 'Tuna', 'Jaja'
  ],
  'Mliječni proizvodi': [
    'Mlijeko', 'Jogurt', 'Sir', 'Maslac', 'Vrhnje'
  ],
  'Začini': [
    'Origano', 'Bazilika', 'Peršin', 'Lovor', 'Cimet', 'Paprika u prahu'
  ]
};

export const InitialPantryStep: React.FC<InitialPantryStepProps> = ({ 
  onNext, 
  onBack, 
  onPantryItemsChange 
}) => {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const toggleItem = (itemName: string, _category: string) => {
    const newSelected = new Set(selectedItems);
    if (selectedItems.has(itemName)) {
      newSelected.delete(itemName);
    } else {
      newSelected.add(itemName);
    }
    setSelectedItems(newSelected);
    
    // Convert to PantryItem array and notify parent
    const pantryItems: PantryItem[] = Object.entries(initialPantryCategories).flatMap(([cat, items]) =>
      items.map(item => ({
        name: item,
        category: cat,
        selected: newSelected.has(item)
      }))
    );
    onPantryItemsChange(pantryItems);
  };

  const handleFinish = () => {
    onNext();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Što trenutno imate u ostavi?
        </h2>
        <p className="text-gray-600">
          Odaberite namirnice koje imate dostupne. Možete dodati više kasnije.
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(initialPantryCategories).map(([category, items]) => (
          <div key={category} className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">
                {category === 'Osnovne namirnice' && '🏪'}
                {category === 'Povrće' && '🥕'}
                {category === 'Meso i riba' && '🍖'}
                {category === 'Mliječni proizvodi' && '🥛'}
                {category === 'Začini' && '🌿'}
              </span>
              {category}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {items.map((item) => (
                <button
                  key={item}
                  onClick={() => toggleItem(item, category)}
                  className={`p-3 rounded-lg border-2 text-left transition-all duration-200 ${
                    selectedItems.has(item)
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium text-sm">{item}</div>
                  {selectedItems.has(item) && (
                    <div className="text-primary-600 text-xs mt-1">✓ Odabrano</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 rounded-lg p-4 mt-6">
        <div className="flex items-start">
          <div className="text-blue-600 text-xl mr-3">💡</div>
          <div>
            <h4 className="font-medium text-blue-900">Savjet</h4>
            <p className="text-sm text-blue-800">
              Ne brinite se ako ne možete sve odabrati sada. Možete dodati namirnice kasnije i aplikacija će vam predložiti recepte na osnovu toga što imate.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200"
        >
          Nazad
        </button>
        
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-2">
            Odabrano: {selectedItems.size} namirnica
          </div>
          <button
            onClick={handleFinish}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
          >
            Završi postavljanje
          </button>
        </div>
      </div>
    </div>
  );
};