export interface RecipeGenerationRequest {
    availableIngredients: string[];
    dietaryRestrictions: string[];
    allergens: string[];
    maxCookingTime: number;
    servings: number;
    mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';
    skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    cuisine?: string;
}
export interface GeneratedRecipe {
    title: string;
    description: string;
    prepTime: number;
    cookTime: number;
    servings: number;
    difficulty: string;
    ingredients: {
        name: string;
        amount: string;
        unit: string;
        available: boolean;
    }[];
    instructions: {
        step: number;
        instruction: string;
        duration?: number;
    }[];
    nutrition: {
        calories: number;
        protein: string;
        carbs: string;
        fat: string;
    };
    tags: string[];
    missingIngredients: string[];
}
export declare class RecipeGeneratorService {
    private createPrompt;
    generateRecipe(request: RecipeGenerationRequest): Promise<GeneratedRecipe>;
    private validateAndEnrichRecipe;
    generateMultipleRecipes(request: RecipeGenerationRequest, count?: number): Promise<GeneratedRecipe[]>;
}
export declare const recipeGeneratorService: RecipeGeneratorService;
//# sourceMappingURL=recipeGenerator.d.ts.map