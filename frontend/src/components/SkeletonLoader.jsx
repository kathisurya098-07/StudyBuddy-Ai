import React from 'react';

export const SkeletonLoader = ({ lines = 3, className = 'h-4 w-full mb-3 rounded-lg' }) => {
  return (
    <div className="w-full">
      {Array.from({ length: lines }).map((_, index) => {
        // Vary the width of the last line for a more natural text skeleton look
        const widthClass = index === lines - 1 ? 'w-4/5' : 'w-full';
        return (
          <div
            key={index}
            className={`shimmer-bg ${className} ${widthClass}`}
          />
        );
      })}
    </div>
  );
};

export default SkeletonLoader;
