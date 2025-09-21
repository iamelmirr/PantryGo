import React from 'react';

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ 
  currentStep, 
  totalSteps 
}) => {
  return (
    <div className="flex justify-center mb-8">
      <div className="flex space-x-4">
        {[...Array(totalSteps)].map((_, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;

          return (
            <div
              key={index}
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                isCompleted
                  ? 'bg-primary-600 border-primary-600 text-white'
                  : isActive
                  ? 'border-primary-600 text-primary-600'
                  : 'border-gray-300 text-gray-400'
              }`}
            >
              {isCompleted ? (
                <CheckIcon className="w-6 h-6" />
              ) : (
                <span className="text-sm font-medium">{stepNumber}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};