import { useState } from 'react';
import { useRecipeStore } from '../../stores/recipeStore';
import { usePantryStore } from '../../stores/pantryStore';
import { useToast } from '../ui/Toast';
import { RecipeGenerationRequest, MEAL_TYPES, SKILL_LEVELS, CUISINE_TYPES } from '../../types/recipe';

interface RecipeGeneratorProps {
  onRecipesGenerated?: (count: number) => void;
}

export const RecipeGenerator: React.FC<RecipeGeneratorProps> = ({ onRecipesGenerated }) => {
  const { generateRecipes, generating, error, clearError } = useRecipeStore();
  const { items: pantryItems } = usePantryStore();
  const { success, error: toastError } = useToast();
  
  const [formData, setFormData] = useState<RecipeGenerationRequest>({
    availableIngredients: [],
    dietaryRestrictions: [],
    allergens: [],
    maxCookingTime: 60,
    servings: 2,
    mealType: 'DINNER',
    skillLevel: 'BEGINNER',
    cuisine: '',
    count: 1
  });

  const [selectedIngredients, setSelectedIngredients] = useState<Set<string>>(new Set());
  const [customIngredient, setCustomIngredient] = useState('');

  // Get available pantry items as ingredient options
  const pantryIngredientNames = pantryItems.map(item => item.name);

  const handleIngredientToggle = (ingredient: string) => {
    const newSelected = new Set(selectedIngredients);
    if (selectedIngredients.has(ingredient)) {
      newSelected.delete(ingredient);
    } else {
      newSelected.add(ingredient);
    }
    setSelectedIngredients(newSelected);
    setFormData(prev => ({ 
      ...prev, 
      availableIngredients: Array.from(newSelected) 
    }));
  };

  const handleAddCustomIngredient = () => {
    if (customIngredient.trim() && !selectedIngredients.has(customIngredient.trim())) {
      handleIngredientToggle(customIngredient.trim());
      setCustomIngredient('');
    }
  };

  const handleAllergenToggle = (allergen: string) => {
    const allergens = formData.allergens.includes(allergen)
      ? formData.allergens.filter(a => a !== allergen)
      : [...formData.allergens, allergen];
    setFormData(prev => ({ ...prev, allergens }));
  };

  const handleDietToggle = (diet: string) => {
    const dietaryRestrictions = formData.dietaryRestrictions.includes(diet)
      ? formData.dietaryRestrictions.filter(d => d !== diet)
      : [...formData.dietaryRestrictions, diet];
    setFormData(prev => ({ ...prev, dietaryRestrictions }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (formData.availableIngredients.length === 0) {
      return;
    }

    try {
      const recipes = await generateRecipes(formData);
      success(`Uspješno generirano ${recipes.length} ${recipes.length === 1 ? 'recept' : 'recepata'}!`);
      onRecipesGenerated?.(recipes.length);
    } catch (err) {
      toastError('Greška pri generiranju recepata. Pokušajte ponovo.');
    }
  };

  const allergenOptions = [
    'Gluten', 'Laktoza', 'Jaja', 'Orašasti plodovi', 'Školjke', 'Riba', 'Soja', 'Mlijeko'
  ];

  const dietOptions = [
    'Vegetarijanska', 'Veganska', 'Keto', 'Paleo', 'Mediteranska', 'Bezglutenska'
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🤖 AI Recipe Generator
        </h2>
        <p className="text-gray-600">
          Generirajte personalizirane recepte na osnovu dostupnih namirnica
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <svg className="w-5 h-5 text-red-400 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex-1">
            <p className="text-red-800 font-medium">Greška pri generiranju recepta</p>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Available Ingredients */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Dostupne namirnice <span className="text-red-500">*</span>
          </h3>
          
          {/* Custom ingredient input */}
          <div className="flex space-x-2 mb-4">
            <input
              type="text"
              value={customIngredient}
              onChange={(e) => setCustomIngredient(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomIngredient())}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Dodajte namirnicu..."
            />
            <button
              type="button"
              onClick={handleAddCustomIngredient}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 transition-colors"
            >
              Dodaj
            </button>
          </div>

          {/* Pantry ingredients */}
          {pantryIngredientNames.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Iz vaše smočnice:</p>
              <div className="flex flex-wrap gap-2">
                {pantryIngredientNames.map((ingredient) => (
                  <button
                    key={ingredient}
                    type="button"
                    onClick={() => handleIngredientToggle(ingredient)}
                    className={`px-3 py-2 rounded-full text-sm transition-all duration-200 ${
                      selectedIngredients.has(ingredient)
                        ? 'bg-primary-100 text-primary-700 border-primary-200 border'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {ingredient}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selected ingredients */}
          {selectedIngredients.size > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                Odabrane namirnice ({selectedIngredients.size}):
              </p>
              <div className="flex flex-wrap gap-2">
                {Array.from(selectedIngredients).map((ingredient) => (
                  <span
                    key={ingredient}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800 border border-primary-200"
                  >
                    {ingredient}
                    <button
                      type="button"
                      onClick={() => handleIngredientToggle(ingredient)}
                      className="ml-2 text-primary-600 hover:text-primary-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recipe Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Meal Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tip obroka
            </label>
            <select
              value={formData.mealType}
              onChange={(e) => setFormData(prev => ({ ...prev, mealType: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {MEAL_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.emoji} {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Skill Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Razina kuhanja
            </label>
            <select
              value={formData.skillLevel}
              onChange={(e) => setFormData(prev => ({ ...prev, skillLevel: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {SKILL_LEVELS.map(level => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          {/* Servings */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Broj porcija
            </label>
            <input
              type="number"
              min="1"
              max="12"
              value={formData.servings}
              onChange={(e) => setFormData(prev => ({ ...prev, servings: parseInt(e.target.value) || 2 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Max Cooking Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max. vrijeme: {formData.maxCookingTime} min
            </label>
            <input
              type="range"
              min="15"
              max="180"
              step="15"
              value={formData.maxCookingTime}
              onChange={(e) => setFormData(prev => ({ ...prev, maxCookingTime: parseInt(e.target.value) }))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>15min</span>
              <span>3h</span>
            </div>
          </div>
        </div>

        {/* Cuisine Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tip kuhinje (opcionalno)
          </label>
          <select
            value={formData.cuisine}
            onChange={(e) => setFormData(prev => ({ ...prev, cuisine: e.target.value || undefined }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Bilo koja kuhinja</option>
            {CUISINE_TYPES.map(cuisine => (
              <option key={cuisine} value={cuisine}>
                {cuisine}
              </option>
            ))}
          </select>
        </div>

        {/* Dietary Restrictions */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Prehrambene preferencije
          </h3>
          <div className="flex flex-wrap gap-2">
            {dietOptions.map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => handleDietToggle(diet)}
                className={`px-3 py-2 rounded-full text-sm transition-all duration-200 ${
                  formData.dietaryRestrictions.includes(diet)
                    ? 'bg-green-100 text-green-700 border-green-200 border'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {diet}
              </button>
            ))}
          </div>
        </div>

        {/* Allergens */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Alergeni i intolerancije
          </h3>
          <div className="flex flex-wrap gap-2">
            {allergenOptions.map((allergen) => (
              <button
                key={allergen}
                type="button"
                onClick={() => handleAllergenToggle(allergen)}
                className={`px-3 py-2 rounded-full text-sm transition-all duration-200 ${
                  formData.allergens.includes(allergen)
                    ? 'bg-red-100 text-red-700 border-red-200 border'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {allergen}
              </button>
            ))}
          </div>
        </div>

        {/* Number of recipes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Broj recepata za generiranje
          </label>
          <div className="flex space-x-4">
            {[1, 2, 3].map(count => (
              <label key={count} className="flex items-center">
                <input
                  type="radio"
                  name="count"
                  value={count}
                  checked={formData.count === count}
                  onChange={(e) => setFormData(prev => ({ ...prev, count: parseInt(e.target.value) }))}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">{count}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-4">
          <button
            type="submit"
            disabled={generating || formData.availableIngredients.length === 0}
            className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 ${
              generating || formData.availableIngredients.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-lg'
            }`}
          >
            {generating ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Generiram recepte...</span>
              </div>
            ) : (
              `🤖 Generiraj ${(formData.count || 1) > 1 ? `${formData.count || 1} recepta` : 'recept'}`
            )}
          </button>
        </div>

        {formData.availableIngredients.length === 0 && (
          <p className="text-center text-sm text-red-600 mt-2">
            Molimo odaberite barem jednu namirnicu za generiranje recepta
          </p>
        )}
      </form>
    </div>
  );
};