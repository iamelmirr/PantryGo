import React, { useState } from 'react';

export interface PreferencesData {
  diet: 'ALL' | 'VEGETARIAN' | 'VEGAN' | 'KETO' | 'PALEO';
  allergens: string[];
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  maxTimeMin: number;
  language: string;
}

interface PreferencesStepProps {
  preferences: PreferencesData;
  onPreferencesChange: (preferences: PreferencesData) => void;
  onNext: () => void;
  onBack: () => void;
}

const dietOptions = [
  { value: 'ALL', label: 'Sve', emoji: '🍽️' },
  { value: 'VEGETARIAN', label: 'Vegetarijanska', emoji: '🥗' },
  { value: 'VEGAN', label: 'Veganska', emoji: '🌱' },
  { value: 'KETO', label: 'Keto', emoji: '🥑' },
  { value: 'PALEO', label: 'Paleo', emoji: '🥩' }
];

const allergenOptions = [
  'Gluten', 'Laktoza', 'Jaja', 'Orašasti plodovi', 'Školjke', 'Riba', 'Soja', 'Mlijeko'
];

const skillLevels = [
  { value: 'BEGINNER', label: 'Početnik', description: 'Jednostavni recepti do 30 min' },
  { value: 'INTERMEDIATE', label: 'Srednji', description: 'Umjereno složeni recepti' },
  { value: 'ADVANCED', label: 'Napredni', description: 'Složeni recepti i tehnike' }
];

export const PreferencesStep: React.FC<PreferencesStepProps> = ({ 
  preferences, 
  onPreferencesChange, 
  onNext, 
  onBack 
}) => {
  const [currentPrefs, setCurrentPrefs] = useState<PreferencesData>(preferences);

  const handleDietChange = (diet: PreferencesData['diet']) => {
    const updated = { ...currentPrefs, diet };
    setCurrentPrefs(updated);
    onPreferencesChange(updated);
  };

  const handleAllergenToggle = (allergen: string) => {
    const allergens = currentPrefs.allergens.includes(allergen)
      ? currentPrefs.allergens.filter(a => a !== allergen)
      : [...currentPrefs.allergens, allergen];
    const updated = { ...currentPrefs, allergens };
    setCurrentPrefs(updated);
    onPreferencesChange(updated);
  };

  const handleSkillChange = (skillLevel: PreferencesData['skillLevel']) => {
    const updated = { ...currentPrefs, skillLevel };
    setCurrentPrefs(updated);
    onPreferencesChange(updated);
  };

  const handleTimeChange = (maxTimeMin: number) => {
    const updated = { ...currentPrefs, maxTimeMin };
    setCurrentPrefs(updated);
    onPreferencesChange(updated);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Postavite svoje preferencije
        </h2>
        <p className="text-gray-600">
          Pomoći ćemo vam prilagoditi recepte vašem ukusu i načinu života
        </p>
      </div>

      <div className="space-y-8">
        {/* Diet preferences */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Prehrambene preferencije</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {dietOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleDietChange(option.value as PreferencesData['diet'])}
                className={`p-3 rounded-lg border-2 text-center transition-all duration-200 ${
                  currentPrefs.diet === option.value
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-1">{option.emoji}</div>
                <div className="font-medium text-sm">{option.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Allergens */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alergeni i intolerancije</h3>
          <div className="flex flex-wrap gap-2">
            {allergenOptions.map((allergen) => (
              <button
                key={allergen}
                onClick={() => handleAllergenToggle(allergen)}
                className={`px-3 py-2 rounded-full text-sm transition-all duration-200 ${
                  currentPrefs.allergens.includes(allergen)
                    ? 'bg-red-100 text-red-700 border-red-200 border'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {allergen}
              </button>
            ))}
          </div>
        </div>

        {/* Skill level */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Razina kuhanja</h3>
          <div className="space-y-3">
            {skillLevels.map((skill) => (
              <label key={skill.value} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="skillLevel"
                  value={skill.value}
                  checked={currentPrefs.skillLevel === skill.value}
                  onChange={() => handleSkillChange(skill.value as PreferencesData['skillLevel'])}
                  className="mr-3 h-4 w-4 text-primary-600"
                />
                <div>
                  <div className="font-medium text-gray-900">{skill.label}</div>
                  <div className="text-sm text-gray-600">{skill.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Max cooking time */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Maksimalno vrijeme kuhanja: {currentPrefs.maxTimeMin} minuta
          </h3>
          <input
            type="range"
            min={15}
            max={120}
            step={15}
            value={currentPrefs.maxTimeMin}
            onChange={(e) => handleTimeChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-sm text-gray-600 mt-1">
            <span>15 min</span>
            <span>60 min</span>
            <span>120 min</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200"
        >
          Nazad
        </button>
        <button
          onClick={onNext}
          className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          Nastavi
        </button>
      </div>
    </div>
  );
};