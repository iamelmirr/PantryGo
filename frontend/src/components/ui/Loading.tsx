import React from 'react';

// Basic skeleton for text lines
export const SkeletonText: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded h-4 ${className}`} />
);

// Basic skeleton for circular elements (avatars, etc.)
export const SkeletonCircle: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ 
  size = 'md', 
  className = '' 
}) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };
  
  return (
    <div className={`animate-pulse bg-gray-200 rounded-full ${sizes[size]} ${className}`} />
  );
};

// Recipe card skeleton
export const RecipeCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-3">
    <div className="animate-pulse bg-gray-200 rounded h-32 w-full" />
    <SkeletonText className="w-3/4" />
    <SkeletonText className="w-1/2 h-3" />
    <div className="flex justify-between items-center pt-2">
      <SkeletonText className="w-16 h-3" />
      <SkeletonText className="w-20 h-8 rounded-md" />
    </div>
  </div>
);

// Pantry item card skeleton
export const PantryItemSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-3">
    <div className="flex justify-between items-start">
      <div className="flex-1 space-y-2">
        <SkeletonText className="w-2/3" />
        <SkeletonText className="w-1/3 h-3" />
      </div>
      <div className="flex space-x-1">
        <SkeletonCircle size="sm" />
        <SkeletonCircle size="sm" />
      </div>
    </div>
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <SkeletonText className="w-1/4 h-3" />
        <SkeletonText className="w-16 h-6 rounded-full" />
      </div>
      <SkeletonText className="w-full h-3" />
    </div>
  </div>
);

// Loading spinner
export const LoadingSpinner: React.FC<{ 
  size?: 'sm' | 'md' | 'lg'; 
  className?: string;
}> = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-primary-600 ${sizes[size]} ${className}`} />
  );
};

// Full page loading
export const PageLoading: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center space-y-4">
      <LoadingSpinner size="lg" className="mx-auto" />
      <p className="text-gray-600 text-sm">{message}</p>
    </div>
  </div>
);

// Loading overlay for existing content
export const LoadingOverlay: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg text-center space-y-4">
      <LoadingSpinner size="lg" className="mx-auto" />
      <p className="text-gray-600 text-sm">{message}</p>
    </div>
  </div>
);

// Button loading state
export const ButtonLoading: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const spinnerSize = size === 'sm' ? 'sm' : 'md';
  return <LoadingSpinner size={spinnerSize} />;
};

// Grid skeleton for multiple items
export const SkeletonGrid: React.FC<{
  count?: number;
  SkeletonComponent: React.ComponentType;
  className?: string;
}> = ({ count = 6, SkeletonComponent, className = '' }) => (
  <div className={`grid gap-4 ${className}`}>
    {Array.from({ length: count }, (_, i) => (
      <SkeletonComponent key={i} />
    ))}
  </div>
);

// Empty state component
export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}> = ({ icon, title, description, action }) => (
  <div className="text-center py-12 px-4">
    {icon && (
      <div className="mx-auto w-12 h-12 text-gray-400 mb-4 flex items-center justify-center">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
    {description && (
      <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">{description}</p>
    )}
    {action && (
      <button
        onClick={action.onClick}
        className="btn-primary touch-manipulation active:scale-95"
      >
        {action.label}
      </button>
    )}
  </div>
);