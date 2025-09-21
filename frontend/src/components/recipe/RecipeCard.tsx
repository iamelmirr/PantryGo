import { Recipe, getDifficultyColor, formatCookingTime } from '../../types/recipe';
import { useRecipeStore } from '../../stores/recipeStore';
import { useState } from 'react';

interface RecipeCardProps {
  recipe: Recipe;
  onViewDetails?: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onViewDetails }) => {
  const { deleteRecipe } = useRecipeStore();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Jeste li sigurni da želite obrisati recept "${recipe.title}"?`)) {
      setIsDeleting(true);
      try {
        await deleteRecipe(recipe.id);
      } catch (error) {
        console.error('Failed to delete recipe:', error);
        setIsDeleting(false);
      }
    }
  };

  const handleCardClick = () => {
    onViewDetails?.(recipe);
  };

  const totalTime = recipe.totalTimeMin || (recipe.prepTime + recipe.cookTime);
  const availableCount = recipe.ingredients?.filter(ing => ing.available || ing.availableInPantry).length || 0;
  const totalIngredients = recipe.ingredients?.length || 0;
  const missingCount = recipe.missingIngredients?.length || (totalIngredients - availableCount);

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden touch-manipulation active:scale-95"
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="p-4 pb-2">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-gray-900 text-lg leading-tight">
            {recipe.title}
          </h3>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-gray-400 hover:text-red-600 transition-colors p-1 disabled:opacity-50"
            title="Obriši recept"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <p className="text-gray-600 text-sm leading-relaxed mb-3 line-clamp-2">
          {recipe.description || recipe.summary}
        </p>

        {/* Recipe Stats */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{formatCookingTime(totalTime)}</span>
            </div>
            
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>{recipe.servings} osob{recipe.servings === 1 ? 'a' : 'e'}</span>
            </div>
          </div>

          <div className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(recipe.difficulty)}`}>
            {recipe.difficulty}
          </div>
        </div>

        {/* Ingredients Status */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>Dostupnost namirnica</span>
            <span>{availableCount}/{totalIngredients}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                availableCount === totalIngredients 
                  ? 'bg-green-500' 
                  : availableCount >= totalIngredients * 0.7 
                  ? 'bg-yellow-500' 
                  : 'bg-red-500'
              }`}
              style={{ width: `${Math.max((availableCount / totalIngredients) * 100, 10)}%` }}
            ></div>
          </div>
        </div>

        {/* Missing Ingredients */}
        {missingCount > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-600 mb-1">Nedostaje ({missingCount}):</p>
            <div className="flex flex-wrap gap-1">
              {recipe.missingIngredients?.slice(0, 3).map((ingredient, index) => (
                <span key={index} className="inline-block px-2 py-1 text-xs bg-red-50 text-red-700 rounded">
                  {ingredient}
                </span>
              ))}
              {missingCount > 3 && (
                <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                  +{missingCount - 3} više
                </span>
              )}
            </div>
          </div>
        )}

        {/* Nutrition Info */}
        {recipe.nutrition && recipe.nutrition.calories > 0 && (
          <div className="flex items-center justify-between text-xs text-gray-600 py-2 border-t border-gray-100">
            <span>{recipe.nutrition.calories} kcal</span>
            <div className="flex space-x-3">
              <span>P: {recipe.nutrition.protein}</span>
              <span>C: {recipe.nutrition.carbs}</span>
              <span>F: {recipe.nutrition.fat}</span>
            </div>
          </div>
        )}

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {recipe.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="inline-block px-2 py-1 text-xs bg-primary-50 text-primary-700 rounded">
                #{tag}
              </span>
            ))}
            {recipe.tags.length > 3 && (
              <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                +{recipe.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Generated timestamp */}
        <div className="mt-3 pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Generirano {new Date(recipe.createdAt).toLocaleDateString('hr-HR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Action Hint */}
      <div className="bg-gray-50 px-4 py-2 text-center">
        <p className="text-xs text-gray-600">
          Kliknite za detalje recepta
        </p>
      </div>
    </div>
  );
};