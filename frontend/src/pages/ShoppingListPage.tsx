import React from "react";
import { ShoppingCart } from "lucide-react";

export const ShoppingListPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Shopping Lists</h1>
          <p className="text-gray-600">Coming soon - create shopping lists from recipes</p>
        </div>
        <div className="text-center py-12">
          <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Shopping Lists Coming Soon</h3>
          <p className="text-gray-500">Full shopping list functionality will be available in the next update.</p>
        </div>
      </div>
    </div>
  );
};
