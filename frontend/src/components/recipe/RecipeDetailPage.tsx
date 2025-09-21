import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Users, ChefHat, ArrowLeft, ShoppingCart, CheckCircle, AlertCircle } from 'lucide-react';
import { Recipe, RecipeIngredient } from '../../types/recipe';
import { useRecipeStore } from '../../stores/recipeStore';
import { usePantryStore } from '../../stores/pantryStore';

interface IngredientWithAvailability extends RecipeIngredient {
  available: boolean;
  pantryQuantity?: number;
  pantryUnit?: string;
}

const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [ingredientsWithAvailability, setIngredientsWithAvailability] = useState<IngredientWithAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  
  const { getRecipeById, addToHistory } = useRecipeStore();
  const { items: pantryItems } = usePantryStore();

  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id) return;
      
      try {
        const fetchedRecipe = await getRecipeById(id);
        if (fetchedRecipe) {
          setRecipe(fetchedRecipe);
          // Add to history when viewing
          await addToHistory(fetchedRecipe);
          
          // Check ingredient availability
          const availabilityCheck = fetchedRecipe.ingredients.map((ingredient: RecipeIngredient) => {
            const pantryItem = pantryItems.find(item => 
              item.name.toLowerCase().includes(ingredient.name.toLowerCase()) ||
              ingredient.name.toLowerCase().includes(item.name.toLowerCase())
            );
            
            return {
              ...ingredient,
              available: !!pantryItem && (pantryItem.quantity || 0) > 0,
              pantryQuantity: pantryItem?.quantity,
              pantryUnit: pantryItem?.unit
            };
          });
          
          setIngredientsWithAvailability(availabilityCheck);
        }
      } catch (error) {
        console.error('Error fetching recipe:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, getRecipeById, addToHistory, pantryItems]);

  const handleCreateShoppingList = () => {
    const missingIngredients = ingredientsWithAvailability.filter(ing => !ing.available);
    if (missingIngredients.length > 0) {
      // Navigate to shopping list with missing ingredients
      const shoppingListData = {
        recipeId: recipe?.id,
        recipeName: recipe?.title,
        ingredients: missingIngredients
      };
      navigate('/shopping-list', { state: shoppingListData });
    }
  };

  const availableIngredientsCount = ingredientsWithAvailability.filter(ing => ing.available).length;
  const totalIngredientsCount = ingredientsWithAvailability.length;
  const availabilityPercentage = totalIngredientsCount > 0 
    ? Math.round((availableIngredientsCount / totalIngredientsCount) * 100) 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Recipe not found</h2>
          <button
            onClick={() => navigate('/recipes')}
            className="text-green-600 hover:text-green-700 font-medium"
          >
            Back to Recipes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/recipes')}
            className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Recipes
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{recipe.title}</h1>
              <p className="text-gray-600 mb-4">{recipe.description}</p>
              
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {recipe.cookTime} mins
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  {recipe.servings} servings
                </div>
                <div className="flex items-center">
                  <ChefHat className="h-4 w-4 mr-1" />
                  {recipe.difficulty}
                </div>
              </div>
            </div>
            
            <div className="mt-4 md:mt-0">
              <button
                onClick={handleCreateShoppingList}
                disabled={availabilityPercentage === 100}
                className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Create Shopping List
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ingredients Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Ingredients</h2>
                <div className="text-sm text-gray-500">
                  {availableIngredientsCount}/{totalIngredientsCount} available
                </div>
              </div>
              
              {/* Availability Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Pantry Availability</span>
                  <span>{availabilityPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      availabilityPercentage >= 80 ? 'bg-green-500' :
                      availabilityPercentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${availabilityPercentage}%` }}
                  ></div>
                </div>
              </div>
              
              {/* Ingredients List */}
              <div className="space-y-3">
                {ingredientsWithAvailability.map((ingredient, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      ingredient.available ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                    }`}
                  >
                    <div className="flex items-center">
                      {ingredient.available ? (
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-500 mr-2 flex-shrink-0" />
                      )}
                      <div>
                        <div className="font-medium text-gray-900">
                          {ingredient.quantity} {ingredient.unit} {ingredient.name}
                        </div>
                        {ingredient.available && ingredient.pantryQuantity && (
                          <div className="text-xs text-gray-500">
                            Have: {ingredient.pantryQuantity} {ingredient.pantryUnit}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Nutrition Info */}
            {recipe.nutrition && (
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Nutrition Info</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{recipe.nutrition.calories}</div>
                    <div className="text-sm text-gray-500">Calories</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{recipe.nutrition.protein}g</div>
                    <div className="text-sm text-gray-500">Protein</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600">{recipe.nutrition.carbs}g</div>
                    <div className="text-sm text-gray-500">Carbs</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{recipe.nutrition.fat}g</div>
                    <div className="text-sm text-gray-500">Fat</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Instructions Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Cooking Instructions</h2>
              
              <div className="space-y-4">
                {recipe.instructions.map((instruction, index) => (
                  <div
                    key={index}
                    className={`flex gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      activeStep === index
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setActiveStep(index)}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      activeStep === index
                        ? 'bg-green-500 text-white'
                        : activeStep > index
                        ? 'bg-green-100 text-green-600'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {index + 1}
                    </div>
                    
                    <div className="flex-1">
                      <p className={`text-sm ${
                        activeStep === index ? 'text-gray-900 font-medium' : 'text-gray-700'
                      }`}>
                        {instruction.instruction}
                      </p>
                      {instruction.duration && (
                        <p className="text-xs text-gray-500 mt-1">
                          <Clock className="inline h-3 w-3 mr-1" />
                          {instruction.duration} mins
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Step Navigation */}
              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
                  disabled={activeStep === 0}
                  className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous Step
                </button>
                <button
                  onClick={() => setActiveStep(Math.min(recipe.instructions.length - 1, activeStep + 1))}
                  disabled={activeStep === recipe.instructions.length - 1}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next Step
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetailPage;