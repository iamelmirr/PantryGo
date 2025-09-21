import { create } from 'zustand';
import { Recipe, RecipeGenerationRequest } from '../types/recipe';

interface RecipeStore {
  recipes: Recipe[];
  currentRecipe: Recipe | null;
  recipeHistory: Recipe[];
  loading: boolean;
  generating: boolean;
  error: string | null;
  
  // Actions
  fetchRecipes: () => Promise<void>;
  generateRecipes: (request: RecipeGenerationRequest) => Promise<Recipe[]>;
  getRecipe: (id: string) => Promise<void>;
  getRecipeById: (id: string) => Promise<Recipe | null>;
  deleteRecipe: (id: string) => Promise<void>;
  addToHistory: (recipe: Recipe) => Promise<void>;
  
  // State management
  setCurrentRecipe: (recipe: Recipe | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useRecipeStore = create<RecipeStore>((set, get) => ({
  recipes: [],
  currentRecipe: null,
  recipeHistory: [],
  loading: false,
  generating: false,
  error: null,

  fetchRecipes: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/recipes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }

      const data = await response.json();
      set({ 
        recipes: data.recipes.map((recipe: any) => ({
          ...recipe,
          createdAt: new Date(recipe.createdAt),
          updatedAt: new Date(recipe.updatedAt)
        })),
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch recipes', 
        loading: false 
      });
    }
  },

  generateRecipes: async (request: RecipeGenerationRequest) => {
    set({ generating: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('/api/recipes/generate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate recipes');
      }

      const data = await response.json();
      const generatedRecipes = data.recipes.map((recipe: any) => ({
        ...recipe,
        createdAt: new Date(recipe.createdAt),
        updatedAt: new Date(recipe.updatedAt)
      }));

      set(state => ({ 
        recipes: [...generatedRecipes, ...state.recipes],
        generating: false 
      }));

      return generatedRecipes;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to generate recipes', 
        generating: false 
      });
      throw error;
    }
  },

  getRecipe: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/recipes/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recipe');
      }

      const data = await response.json();
      const recipe = {
        ...data.recipe,
        createdAt: new Date(data.recipe.createdAt),
        updatedAt: new Date(data.recipe.updatedAt)
      };

      set({ 
        currentRecipe: recipe,
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch recipe', 
        loading: false 
      });
    }
  },

  deleteRecipe: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/recipes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete recipe');
      }

      set(state => ({
        recipes: state.recipes.filter(recipe => recipe.id !== id),
        currentRecipe: state.currentRecipe?.id === id ? null : state.currentRecipe,
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete recipe', 
        loading: false 
      });
    }
  },

  getRecipeById: async (id: string): Promise<Recipe | null> => {
    const state = get();
    
    // First check if we already have it in the store
    let recipe = state.recipes.find(r => r.id === id);
    if (recipe) {
      return recipe;
    }

    // If not found locally, fetch from API
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/recipes/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recipe');
      }

      const data = await response.json();
      recipe = {
        ...data.recipe,
        createdAt: new Date(data.recipe.createdAt),
        updatedAt: new Date(data.recipe.updatedAt)
      };

      return recipe || null;
    } catch (error) {
      console.error('Error fetching recipe by ID:', error);
      return null;
    }
  },

  addToHistory: async (recipe: Recipe) => {
    set(state => {
      // Add to history, removing duplicate if exists and keeping max 20 items
      const filteredHistory = state.recipeHistory.filter(r => r.id !== recipe.id);
      const newHistory = [recipe, ...filteredHistory].slice(0, 20);
      
      return {
        recipeHistory: newHistory
      };
    });
  },

  setCurrentRecipe: (recipe) => set({ currentRecipe: recipe }),
  
  clearError: () => set({ error: null }),

  reset: () => set({
    recipes: [],
    currentRecipe: null,
    recipeHistory: [],
    loading: false,
    generating: false,
    error: null
  })
}));