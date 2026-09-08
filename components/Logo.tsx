import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-24 h-24" }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Dark blue background */}
    <rect width="100" height="100" rx="24" fill="#0f172a" />
    
    {/* Left vertical ribbon */}
    <path 
      d="M32 24C41 24 46 30 46 42V70C46 76 38 78 32 74C26 70 24 62 24 54V34C24 28 27 24 32 24Z" 
      fill="url(#teal-grad-1)" 
    />
    
    {/* Bottom horizontal ribbon overlapping */}
    <path 
      d="M26 68C32 82 52 84 66 76C72 72 74 66 70 62C66 58 58 60 52 64C42 70 34 66 32 58C30 52 26 50 26 68Z" 
      fill="url(#teal-grad-2)" 
    />

    {/* Four-pointed star */}
    <path 
      d="M66 28C66 36 60 42 52 42C60 42 66 48 66 56C66 48 72 42 80 42C72 42 66 36 66 28Z" 
      fill="#5eead4" 
    />

    <defs>
      <linearGradient id="teal-grad-1" x1="24" y1="24" x2="46" y2="74" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2dd4bf" />
        <stop offset="1" stopColor="#0f766e" />
      </linearGradient>
      <linearGradient id="teal-grad-2" x1="26" y1="58" x2="74" y2="80" gradientUnits="userSpaceOnUse">
        <stop stopColor="#14b8a6" />
        <stop offset="1" stopColor="#042f2e" />
      </linearGradient>
    </defs>
  </svg>
);
