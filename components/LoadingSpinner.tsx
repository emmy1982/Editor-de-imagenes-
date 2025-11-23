import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-red-200 rounded-full animate-ping"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-t-red-600 border-r-green-600 border-b-red-600 border-l-green-600 rounded-full animate-spin"></div>
      </div>
      <p className="text-green-800 font-medium animate-pulse">Designing your holiday scene...</p>
    </div>
  );
};
