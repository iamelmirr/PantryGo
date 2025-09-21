import { usePantryStore } from '../../stores/pantryStore';
import { PANTRY_CATEGORIES } from '../../types/pantry';

export const PantryFilters = () => {
  const { filters, sortOptions, setFilters, setSortOptions } = usePantryStore();

  const locationOptions = [
    { value: 'all', label: 'Sve lokacije' },
    { value: 'PANTRY', label: '🏪 Smočnica' },
    { value: 'FRIDGE', label: '🧊 Hladnjak' },
    { value: 'FREEZER', label: '❄️ Zamrzivač' }
  ];

  const categoryOptions = [
    { value: 'all', label: 'Sve kategorije' },
    ...PANTRY_CATEGORIES.map(cat => ({ value: cat, label: cat }))
  ];

  const expiryOptions = [
    { value: 'all', label: 'Sve namirnice' },
    { value: 'expired', label: '🔴 Istekle' },
    { value: 'expiring', label: '🟡 Uskoro istječu' }
  ];

  const sortOptions_list = [
    { field: 'name', label: 'Naziv' },
    { field: 'expiryDate', label: 'Datum isteka' },
    { field: 'createdAt', label: 'Datum dodavanja' },
    { field: 'quantity', label: 'Količina' }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pretraži
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Naziv ili kategorija..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <svg className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Location filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lokacija
          </label>
          <select
            value={filters.location}
            onChange={(e) => setFilters({ location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {locationOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Category filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kategorija
          </label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ category: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {categoryOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Expiry status filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status isteka
          </label>
          <select
            value={filters.expiryStatus}
            onChange={(e) => setFilters({ expiryStatus: e.target.value as any })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {expiryOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sort options */}
      <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
        <span className="text-sm font-medium text-gray-700">Sortiranje:</span>
        
        <select
          value={sortOptions.field}
          onChange={(e) => setSortOptions({ 
            ...sortOptions, 
            field: e.target.value as any 
          })}
          className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {sortOptions_list.map(option => (
            <option key={option.field} value={option.field}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          onClick={() => setSortOptions({ 
            ...sortOptions, 
            direction: sortOptions.direction === 'asc' ? 'desc' : 'asc' 
          })}
          className="flex items-center px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          title={sortOptions.direction === 'asc' ? 'Sortiraj silazno' : 'Sortiraj uzlazno'}
        >
          {sortOptions.direction === 'asc' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
            </svg>
          )}
          <span className="ml-1">
            {sortOptions.direction === 'asc' ? 'Uzlazno' : 'Silazno'}
          </span>
        </button>
      </div>
    </div>
  );
};