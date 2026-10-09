import React from 'react';
import logoImg from '../src/assets/logo.png';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-24 h-24" }) => (
  <img 
    src={logoImg} 
    alt="Lumina Finance" 
    className={`${className} object-contain rounded-3xl`}
  />
);
