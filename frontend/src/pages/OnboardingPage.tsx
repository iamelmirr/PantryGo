import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepIndicator } from '../components/onboarding/StepIndicator';
import { WelcomeStep } from '../components/onboarding/WelcomeStep';
import { PreferencesStep, PreferencesData } from '../components/onboarding/PreferencesStep';
import { InitialPantryStep, PantryItem } from '../components/onboarding/InitialPantryStep';

const TOTAL_STEPS = 3;

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [preferences, setPreferences] = useState<PreferencesData>({
    diet: 'ALL',
    allergens: [],
    skillLevel: 'BEGINNER',
    maxTimeMin: 30,
    language: 'hr'
  });
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      // Finish onboarding
      finishOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const finishOnboarding = async () => {
    try {
      // Here we would typically save user preferences and initial pantry items to the backend
      console.log('Saving preferences:', preferences);
      console.log('Saving initial pantry items:', pantryItems.filter(item => item.selected));
      
      // For now, just navigate to the main app
      navigate('/');
    } catch (error) {
      console.error('Error finishing onboarding:', error);
    }
  };

  const handlePreferencesChange = (newPreferences: PreferencesData) => {
    setPreferences(newPreferences);
  };

  const handlePantryItemsChange = (items: PantryItem[]) => {
    setPantryItems(items);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
        
        <div className="max-w-4xl mx-auto">
          {currentStep === 1 && (
            <WelcomeStep onNext={handleNext} />
          )}
          
          {currentStep === 2 && (
            <PreferencesStep
              preferences={preferences}
              onPreferencesChange={handlePreferencesChange}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}
          
          {currentStep === 3 && (
            <InitialPantryStep
              onNext={handleNext}
              onBack={handleBack}
              onPantryItemsChange={handlePantryItemsChange}
            />
          )}
        </div>
        
        {/* Skip option */}
        {currentStep > 1 && (
          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/')}
              className="text-gray-500 hover:text-gray-700 text-sm underline"
            >
              Preskočite i idite na glavnu stranicu
            </button>
          </div>
        )}
      </div>
    </div>
  );
};