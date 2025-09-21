import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat } from 'lucide-react';
import { useRecipeStore } from '../stores/recipeStore';
import { usePantryStore } from '../stores/pantryStore';
import { Recipe } from '../types/recipe';
import { RecipeGenerator } from '../components/recipe/RecipeGenerator';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { RecipeCardSkeleton, SkeletonGrid, EmptyState } from '../components/ui/Loading';

export const RecipesPage = () => {
  const navigate = useNavigate();
  const { recipes, loading, error, fetchRecipes, clearError, setCurrentRecipe } = useRecipeStore();
  const { items: pantryItems, fetchItems } = usePantryStore();
  const [showGenerator, setShowGenerator] = useState(false);

  useEffect(() => {
    fetchRecipes();
    fetchItems();
  }, [fetchRecipes, fetchItems]);

  const handleRecipesGenerated = (_count: number) => {
    setShowGenerator(false);
    // Scroll to top to show new recipes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewRecipe = (recipe: Recipe) => {
    setCurrentRecipe(recipe);
    navigate(`/recipes/${recipe.id}`);
  };

  const handleToggleGenerator = () => {
    setShowGenerator(!showGenerator);
    clearError();
  };

  if (loading && recipes.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Recepti</h1>
        </div>
        <SkeletonGrid 
          count={6}
          SkeletonComponent={RecipeCardSkeleton}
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
          <h1 className="text-3xl font-bold text-gray-900">🍳 Recepti</h1>
          <p className="text-gray-600 mt-1">
            Generirajte nove recepte ili pregledajte postojeće
            {recipes.length > 0 && ` (${recipes.length} ${recipes.length === 1 ? 'recept' : 'recepata'})`}
          </p>
        </div>
        <button
          onClick={handleToggleGenerator}
          className={`font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 ${
            showGenerator 
              ? 'bg-gray-600 hover:bg-gray-700 text-white'
              : 'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {showGenerator ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            )}
          </svg>
          <span>{showGenerator ? 'Zatvori generator' : 'Generiraj recepte'}</span>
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

      {/* Recipe Generator */}
      {showGenerator && (
        <div className="mb-8">
          <RecipeGenerator onRecipesGenerated={handleRecipesGenerated} />
        </div>
      )}

      {/* Recipe Grid */}
      {recipes.length === 0 ? (
        <EmptyState
          icon={<ChefHat className="w-12 h-12" />}
          title="Nema generiranih recepata"
          description="Koristite AI generator da kreirate personalizirane recepte na osnovu namirnica u vašoj smočnici."
          action={!showGenerator ? {
            label: "🤖 Generiraj prvi recept",
            onClick: () => setShowGenerator(true)
          } : undefined}
        />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center">
                <div className="text-2xl mr-3">📚</div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{recipes.length}</p>
                  <p className="text-sm text-gray-600">Ukupno recepata</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center">
                <div className="text-2xl mr-3">🥘</div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{pantryItems.length}</p>
                  <p className="text-sm text-gray-600">Namirnica u smočnici</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center">
                <div className="text-2xl mr-3">✅</div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {recipes.filter(recipe => 
                      (recipe.missingIngredients?.length || 0) === 0
                    ).length}
                  </p>
                  <p className="text-sm text-gray-600">Mogu napraviti odmah</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recipes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                onViewDetails={handleViewRecipe}
              />
            ))}
          </div>
        </>
      )}

      {/* Loading overlay */}
      {loading && recipes.length > 0 && (
        <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-3 flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
          <span className="text-sm text-gray-600">Ažuriranje...</span>
        </div>
      )}
    </div>
  );
};