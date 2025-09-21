import { Routes, Route } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { usePWA } from './hooks/usePWA';
import { Layout } from './components/Layout';
import { InstallBanner } from './components/pwa/InstallBanner';
import { ToastProvider } from './components/ui/Toast';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PantryPage } from './pages/PantryPage';
import { RecipesPage } from './pages/RecipesPage';
import { ShoppingListPage } from './pages/ShoppingListPage';
import { ProfilePage } from './pages/ProfilePage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { PrivateRoute } from './components/PrivateRoute';

function App() {
  const { isLoading } = useAuthStore();
  
  // Initialize PWA functionality
  usePWA();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <InstallBanner />
      <Routes>
        {/* Public routes */}
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Protected routes */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <Layout>
                <Routes>
                  <Route path="/onboarding" element={<OnboardingPage />} />
                  <Route path="/" element={<PantryPage />} />
                  <Route path="/recipes" element={<RecipesPage />} />
                  <Route path="/recipes/:id" element={<RecipeDetailPage />} />
                  <Route path="/shopping" element={<ShoppingListPage />} />
                  <Route path="/shopping-list" element={<ShoppingListPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Routes>
              </Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </ToastProvider>
  );
}

export default App;