"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const recipeGenerator_1 = require("../services/recipeGenerator");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
router.use(auth_1.authenticateToken);
const recipeGenerationSchema = zod_1.z.object({
    availableIngredients: zod_1.z.array(zod_1.z.string()).min(1, 'At least one ingredient is required'),
    dietaryRestrictions: zod_1.z.array(zod_1.z.string()).default([]),
    allergens: zod_1.z.array(zod_1.z.string()).default([]),
    maxCookingTime: zod_1.z.number().min(5).max(300).default(60),
    servings: zod_1.z.number().min(1).max(12).default(2),
    mealType: zod_1.z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']).default('DINNER'),
    skillLevel: zod_1.z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
    cuisine: zod_1.z.string().optional(),
});
router.get('/', async (req, res) => {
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
    }
    catch (error) {
        console.error('Failed to fetch recipes:', error);
        res.status(500).json({ error: 'Failed to fetch recipes' });
    }
});
router.post('/generate', async (req, res) => {
    try {
        const data = recipeGenerationSchema.parse(req.body);
        const { count = 1 } = req.body;
        if (!process.env.OPENAI_API_KEY) {
            return res.status(503).json({
                error: 'Recipe generation service is not available. Please configure OpenAI API key.'
            });
        }
        const recipes = count > 1
            ? await recipeGenerator_1.recipeGeneratorService.generateMultipleRecipes(data, Math.min(count, 3))
            : [await recipeGenerator_1.recipeGeneratorService.generateRecipe(data)];
        if (recipes.length === 0) {
            return res.status(500).json({ error: 'Failed to generate any recipes' });
        }
        const savedRecipes = [];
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
                        nutritionInfo: recipe.nutrition,
                        rawAiResponse: recipe,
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
            }
            catch (dbError) {
                console.error('Failed to save recipe to database:', dbError);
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
    }
    catch (error) {
        console.error('Recipe generation error:', error);
        if (error instanceof zod_1.z.ZodError) {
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
router.get('/:id', async (req, res) => {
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
    }
    catch (error) {
        console.error('Failed to fetch recipe:', error);
        res.status(500).json({ error: 'Failed to fetch recipe' });
    }
});
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.recipe.deleteMany({
            where: {
                id: id,
                userId: req.userId
            }
        });
        res.json({ message: 'Recipe deleted successfully' });
    }
    catch (error) {
        console.error('Failed to delete recipe:', error);
        res.status(500).json({ error: 'Failed to delete recipe' });
    }
});
exports.default = router;
//# sourceMappingURL=recipes.js.map