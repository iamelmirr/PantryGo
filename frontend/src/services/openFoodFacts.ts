// Open Food Facts API integration
// API Documentation: https://openfoodfacts.github.io/api-documentation/

interface OpenFoodFactsProduct {
  code: string;
  status: number;
  status_verbose: string;
  product?: {
    product_name?: string;
    product_name_en?: string;
    brands?: string;
    categories?: string;
    quantity?: string;
    packaging?: string;
    nutriments?: {
      energy?: number;
      fat?: number;
      carbohydrates?: number;
      proteins?: number;
      salt?: number;
      fiber?: number;
    };
    ingredients_text?: string;
    image_url?: string;
    image_small_url?: string;
  };
}

export interface ProductInfo {
  name: string;
  brand?: string;
  category?: string;
  quantity?: string;
  packaging?: string;
  imageUrl?: string;
  nutrition?: {
    energy?: number;
    fat?: number;
    carbohydrates?: number;
    proteins?: number;
    salt?: number;
    fiber?: number;
  };
  ingredients?: string;
}

class OpenFoodFactsService {
  private baseUrl = 'https://world.openfoodfacts.org/api/v2/product/';

  async getProduct(barcode: string): Promise<ProductInfo | null> {
    try {
      const response = await fetch(`${this.baseUrl}${barcode}.json`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: OpenFoodFactsProduct = await response.json();

      if (data.status === 0 || !data.product) {
        return null; // Product not found
      }

      const product = data.product;
      
      // Extract product name (prefer localized name)
      const name = product.product_name || product.product_name_en || 'Nepoznat proizvod';
      
      // Clean and format the data
      return {
        name: name.trim(),
        brand: product.brands?.split(',')[0]?.trim(),
        category: this.mapCategory(product.categories),
        quantity: product.quantity?.trim(),
        packaging: product.packaging?.trim(),
        imageUrl: product.image_small_url || product.image_url,
        nutrition: product.nutriments ? {
          energy: product.nutriments.energy,
          fat: product.nutriments.fat,
          carbohydrates: product.nutriments.carbohydrates,
          proteins: product.nutriments.proteins,
          salt: product.nutriments.salt,
          fiber: product.nutriments.fiber,
        } : undefined,
        ingredients: product.ingredients_text?.trim(),
      };
    } catch (error) {
      console.error('Error fetching product from OpenFoodFacts:', error);
      throw new Error('Greška pri dohvaćanju informacija o proizvodu');
    }
  }

  private mapCategory(categories?: string): string | undefined {
    if (!categories) return undefined;

    const categoryList = categories.toLowerCase().split(',').map(c => c.trim());
    
    // Map Open Food Facts categories to our pantry categories
    const categoryMappings: Record<string, string> = {
      // Fruits and vegetables
      'fruits': 'VOĆE',
      'vegetables': 'POVRĆE',
      'fresh fruits': 'VOĆE',
      'fresh vegetables': 'POVRĆE',
      
      // Dairy
      'dairy': 'MLIJEČNI PROIZVODI',
      'milk': 'MLIJEČNI PROIZVODI',
      'cheese': 'MLIJEČNI PROIZVODI',
      'yogurt': 'MLIJEČNI PROIZVODI',
      'yoghurt': 'MLIJEČNI PROIZVODI',
      
      // Meat and protein
      'meat': 'MESO I RIBA',
      'fish': 'MESO I RIBA',
      'poultry': 'MESO I RIBA',
      'seafood': 'MESO I RIBA',
      'eggs': 'MESO I RIBA',
      
      // Grains and cereals
      'cereals': 'ŽITARICE I KRUH',
      'bread': 'ŽITARICE I KRUH',
      'pasta': 'ŽITARICE I KRUH',
      'rice': 'ŽITARICE I KRUH',
      'flour': 'ŽITARICE I KRUH',
      
      // Canned goods
      'canned': 'KONZERVIRANO',
      'preserved': 'KONZERVIRANO',
      'tinned': 'KONZERVIRANO',
      
      // Frozen
      'frozen': 'SMRZNUTO',
      
      // Condiments and spices
      'condiments': 'ZAČINI I UMACI',
      'spices': 'ZAČINI I UMACI',
      'sauces': 'ZAČINI I UMACI',
      'oils': 'ZAČINI I UMACI',
      'vinegar': 'ZAČINI I UMACI',
      
      // Beverages
      'beverages': 'PIĆA',
      'drinks': 'PIĆA',
      'juices': 'PIĆA',
      
      // Snacks and sweets
      'snacks': 'GRICKALICE',
      'sweets': 'GRICKALICE',
      'chocolate': 'GRICKALICE',
      'candy': 'GRICKALICE',
    };

    // Find the first matching category
    for (const category of categoryList) {
      for (const [key, value] of Object.entries(categoryMappings)) {
        if (category.includes(key)) {
          return value;
        }
      }
    }

    return undefined;
  }

  // Test connection to the API
  async testConnection(): Promise<boolean> {
    try {
      // Test with a well-known product (Coca-Cola)
      const response = await fetch(`${this.baseUrl}3017620422003.json`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const openFoodFactsService = new OpenFoodFactsService();