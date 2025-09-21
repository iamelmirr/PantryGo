import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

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

export class RecipeGeneratorService {
  private createPrompt(request: RecipeGenerationRequest): string {
    const {
      availableIngredients,
      dietaryRestrictions,
      allergens,
      maxCookingTime,
      servings,
      mealType,
      skillLevel,
      cuisine
    } = request;

    const restrictionsText = dietaryRestrictions.length > 0 
      ? `Dietary restrictions: ${dietaryRestrictions.join(', ')}. ` 
      : '';
    
    const allergensText = allergens.length > 0 
      ? `IMPORTANT: Avoid these allergens: ${allergens.join(', ')}. ` 
      : '';
    
    const cuisineText = cuisine ? `Cuisine style: ${cuisine}. ` : '';
    
    const skillText = {
      BEGINNER: 'Keep it simple with basic cooking techniques.',
      INTERMEDIATE: 'Use moderate cooking skills and techniques.',
      ADVANCED: 'Feel free to use complex cooking techniques.'
    }[skillLevel];

    return `Create a ${mealType.toLowerCase()} recipe for ${servings} people using primarily these available ingredients: ${availableIngredients.join(', ')}.

Requirements:
- Maximum cooking time: ${maxCookingTime} minutes
- Skill level: ${skillLevel.toLowerCase()} - ${skillText}
- ${restrictionsText}${allergensText}${cuisineText}
- Use as many available ingredients as possible
- Minimize ingredients not in the available list
- Provide realistic portions and cooking times
- Include nutritional information

Return ONLY a valid JSON object with this exact structure:
{
  "title": "Recipe name",
  "description": "Brief appetizing description",
  "prepTime": number_in_minutes,
  "cookTime": number_in_minutes,
  "servings": ${servings},
  "difficulty": "Easy|Medium|Hard",
  "ingredients": [
    {
      "name": "ingredient name",
      "amount": "quantity",
      "unit": "unit of measurement",
      "available": true_if_in_available_ingredients_false_otherwise
    }
  ],
  "instructions": [
    {
      "step": 1,
      "instruction": "Step description",
      "duration": optional_minutes_for_this_step
    }
  ],
  "nutrition": {
    "calories": estimated_calories_per_serving,
    "protein": "Xg",
    "carbs": "Xg", 
    "fat": "Xg"
  },
  "tags": ["tag1", "tag2"],
  "missingIngredients": ["ingredients_not_in_available_list"]
}`;
  }

  async generateRecipe(request: RecipeGenerationRequest): Promise<GeneratedRecipe> {
    try {
      const prompt = this.createPrompt(request);
      
      const completion = await openai.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a professional chef and nutritionist. Generate creative, practical recipes that prioritize using available ingredients. Always return valid JSON format exactly as requested. Be precise with measurements and realistic with cooking times."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "gpt-3.5-turbo",
        temperature: 0.7,
        max_tokens: 1500,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      let recipe: GeneratedRecipe;
      try {
        recipe = JSON.parse(content);
      } catch (parseError) {
        console.error('Failed to parse OpenAI response:', content);
        throw new Error('Invalid recipe format received');
      }

      // Validate and enrich the recipe
      this.validateAndEnrichRecipe(recipe, request.availableIngredients);

      return recipe;
    } catch (error) {
      console.error('Recipe generation error:', error);
      throw error;
    }
  }

  private validateAndEnrichRecipe(recipe: GeneratedRecipe, availableIngredients: string[]): void {
    // Ensure required fields exist
    if (!recipe.title || !recipe.ingredients || !recipe.instructions) {
      throw new Error('Invalid recipe structure');
    }

    // Calculate available vs missing ingredients
    const availableSet = new Set(availableIngredients.map(ing => ing.toLowerCase()));
    const missingIngredients: string[] = [];

    recipe.ingredients.forEach(ingredient => {
      const isAvailable = availableSet.has(ingredient.name.toLowerCase());
      ingredient.available = isAvailable;
      
      if (!isAvailable) {
        missingIngredients.push(ingredient.name);
      }
    });

    recipe.missingIngredients = missingIngredients;

    // Ensure instructions have step numbers
    recipe.instructions.forEach((instruction, index) => {
      if (!instruction.step) {
        instruction.step = index + 1;
      }
    });

    // Add default values if missing
    if (!recipe.nutrition) {
      recipe.nutrition = {
        calories: 0,
        protein: '0g',
        carbs: '0g',
        fat: '0g'
      };
    }

    if (!recipe.tags) {
      recipe.tags = [];
    }
  }

  async generateMultipleRecipes(
    request: RecipeGenerationRequest, 
    count: number = 3
  ): Promise<GeneratedRecipe[]> {
    const recipes: GeneratedRecipe[] = [];
    
    for (let i = 0; i < count; i++) {
      try {
        // Add some variation to the prompt for each recipe
        const modifiedRequest = {
          ...request,
          cuisine: i === 0 ? request.cuisine : undefined // Remove cuisine restriction for variety
        };
        
        const recipe = await this.generateRecipe(modifiedRequest);
        recipes.push(recipe);
        
        // Small delay to avoid rate limiting
        if (i < count - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error(`Failed to generate recipe ${i + 1}:`, error);
        // Continue with other recipes even if one fails
      }
    }
    
    return recipes;
  }
}

export const recipeGeneratorService = new RecipeGeneratorService();