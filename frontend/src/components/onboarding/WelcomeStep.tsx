import React from 'react';

interface WelcomeStepProps {
  onNext: () => void;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({ onNext }) => {
  return (
    <div className="text-center max-w-md mx-auto">
      <div className="mb-8">
        <div className="text-6xl mb-4">🍳</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Dobrodošli u PantryGo!
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          Vaš pametni asistent za upravljanje namirnicama i kreiranje ukusnih obroka. 
          Nikada više nećete imati problema s pitanjem "Što da kuhamo danas?".
        </p>
      </div>

      <div className="bg-primary-50 rounded-xl p-6 mb-8">
        <div className="space-y-4">
          <div className="flex items-start">
            <div className="text-2xl mr-3">📱</div>
            <div>
              <h3 className="font-semibold text-gray-900">Jednostavno upravljanje</h3>
              <p className="text-sm text-gray-600">Pratite namirnice u vašoj ostavi</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="text-2xl mr-3">🤖</div>
            <div>
              <h3 className="font-semibold text-gray-900">AI recepti</h3>
              <p className="text-sm text-gray-600">Personalizirani recepti na osnovu dostupnih namirnica</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="text-2xl mr-3">🛒</div>
            <div>
              <h3 className="font-semibold text-gray-900">Pametna lista za kupovinu</h3>
              <p className="text-sm text-gray-600">Automatski generirane liste na osnovu potreba</p>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={onNext}
        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
      >
        Počnimo s postavljanjem
      </button>
    </div>
  );
};