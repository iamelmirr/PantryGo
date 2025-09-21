import { Router } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { recipeGeneratorService, RecipeGenerationRequest } from '../services/recipeGenerator';

const router = Router();
const prisma = new PrismaClient();
router.use(authenticateToken);

const recipeGenerationSchema = z.object({
  availableIngredients: z.array(z.string()).min(1, 'At least one ingredient is required'),
  dietaryRestrictions: z.array(z.string()).default([]),
  allergens: z.array(z.string()).default([]),
  maxCookingTime: z.number().min(5).max(300).default(60),
  servings: z.number().min(1).max(12).default(2),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']).default('DINNER'),
  skillLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  cuisine: z.string().optional(),
});

// Get user's recipe history
router.get('/', async (req: any, res: any) => {
  try {
    const recipes = await prisma.recipe.findMany({
      where: { userId: req.userId },
      include: {
        ingredients: true
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    res.json({ recipes, count: recipes.length });
  } catch (error: any) {
    console.error('Failed to fetch recipes:', error);
    res.status(500).json({ error: 'Failed to fetch recipes' });
  }
});

// Generate new recipe(s)
router.post('/generate', async (req: any, res: any) => {
  try {
    const data = recipeGenerationSchema.parse(req.body);
    const { count = 1 } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'Recipe generation service is not available. Please configure OpenAI API key.' 
      });
    }

    // Generate recipes
    const recipes = count > 1 
      ? await recipeGeneratorService.generateMultipleRecipes(data, Math.min(count, 3))
      : [await recipeGeneratorService.generateRecipe(data)];

    if (recipes.length === 0) {
      return res.status(500).json({ error: 'Failed to generate any recipes' });
    }

    // Save recipes to database
    const savedRecipes: any[] = [];
    for (const recipe of recipes) {
      try {
        const savedRecipe = await prisma.recipe.create({
          data: {
            title: recipe.title,
            summary: recipe.description,
            servings: recipe.servings,
            totalTimeMin: recipe.prepTime + recipe.cookTime,
            steps: recipe.instructions.map(inst => inst.instruction),
            substitutions: [],
            nutritionInfo: recipe.nutrition as any,
            rawAiResponse: recipe as any,
            userId: req.userId,
            ingredients: {
              create: recipe.ingredients.map((ingredient) => ({
                name: ingredient.name,
                quantity: parseFloat(ingredient.amount) || 1,
                unit: ingredient.unit,
                optional: false,
                availableInPantry: ingredient.available
              }))
            }
          },
          include: {
            ingredients: true
          }
        });

        // Add missing fields for frontend compatibility
        savedRecipes.push({
          ...savedRecipe,
          description: savedRecipe.summary,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          difficulty: recipe.difficulty,
          tags: recipe.tags,
          missingIngredients: recipe.missingIngredients,
          nutrition: recipe.nutrition,
          instructions: recipe.instructions
        });
      } catch (dbError) {
        console.error('Failed to save recipe to database:', dbError);
        // Still return the generated recipe even if saving fails
        savedRecipes.push({
          id: `temp-${Date.now()}`,
          ...recipe,
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: req.userId,
          summary: recipe.description,
          totalTimeMin: recipe.prepTime + recipe.cookTime,
          steps: recipe.instructions.map(inst => inst.instruction),
          substitutions: [],
          nutritionInfo: recipe.nutrition,
          rawAiResponse: recipe,
          source: 'ai'
        });
      }
    }

    res.json({ 
      recipes: savedRecipes, 
      count: savedRecipes.length,
      message: `Generated ${savedRecipes.length} recipe${savedRecipes.length > 1 ? 's' : ''} successfully!`
    });

  } catch (error: any) {
    console.error('Recipe generation error:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid request data', 
        details: error.errors 
      });
    }

    if (error.message?.includes('API key')) {
      return res.status(503).json({ 
        error: 'Recipe generation service is temporarily unavailable' 
      });
    }

    res.status(500).json({ 
      error: error.message || 'Failed to generate recipe' 
    });
  }
});

// Get specific recipe
router.get('/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params;
    
    const recipe = await prisma.recipe.findFirst({
      where: { 
        id: id,
        userId: req.userId 
      },
      include: {
        ingredients: true
      }
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json({ recipe });
  } catch (error: any) {
    console.error('Failed to fetch recipe:', error);
    res.status(500).json({ error: 'Failed to fetch recipe' });
  }
});

// Delete recipe
router.delete('/:id', async (req: any, res: any) => {
  try {
    const { id } = req.params;
    
    await prisma.recipe.deleteMany({
      where: { 
        id: id,
        userId: req.userId 
      }
    });

    res.json({ message: 'Recipe deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete recipe:', error);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

export default router;