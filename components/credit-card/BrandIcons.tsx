import React from 'react';
import { CreditCard as CardIcon } from 'lucide-react';

export const MastercardIcon = () => (
  <svg viewBox="0 0 32 20" className="w-8 h-5">
    <circle cx="10" cy="10" r="10" fill="#EB001B" fillOpacity="0.9" />
    <circle cx="22" cy="10" r="10" fill="#F79E1B" fillOpacity="0.9" />
  </svg>
);

export const VisaIcon = () => (
  <svg viewBox="0 0 32 20" className="w-8 h-5">
    <rect width="32" height="20" rx="2" fill="#fff" stroke="#E5E7EB" strokeWidth="1" className="stroke-gray-200 dark:stroke-gray-700" />
    <text x="16" y="15" fontSize="10" fontWeight="bold" fill="#1A1F71" textAnchor="middle" style={{ fontStyle: 'italic', fontFamily: 'serif' }}>VISA</text>
  </svg>
);

export const EloIcon = () => (
  <svg viewBox="0 0 32 20" className="w-8 h-5">
    <rect width="32" height="20" rx="2" fill="#fff" stroke="#E5E7EB" strokeWidth="1" className="stroke-gray-200 dark:stroke-gray-700" />
    <circle cx="10" cy="10" r="4" fill="#EF4123" />
    <circle cx="16" cy="6" r="4" fill="#FDB913" />
    <circle cx="22" cy="10" r="4" fill="#00A4E0" />
  </svg>
);

export const AmexIcon = () => (
  <svg viewBox="0 0 32 20" className="w-8 h-5">
    <rect width="32" height="20" rx="2" fill="#006FCF" />
    <text x="16" y="13" fontSize="5" fontWeight="bold" fill="white" textAnchor="middle">AMEX</text>
  </svg>
);

export const HipercardIcon = () => (
  <svg viewBox="0 0 32 20" className="w-8 h-5">
    <rect width="32" height="20" rx="2" fill="#BE0000" />
    <text x="16" y="13" fontSize="4" fontWeight="bold" fill="white" textAnchor="middle">HIPERCARD</text>
  </svg>
);

export const OtherIcon = () => (
  <div className="w-8 h-5 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">
    <CardIcon size={12} className="text-gray-500 dark:text-gray-400" />
  </div>
);

export const getBrandIcon = (brandId: string) => {
  switch (brandId.toLowerCase()) {
    case 'mastercard': return <MastercardIcon />;
    case 'visa': return <VisaIcon />;
    case 'elo': return <EloIcon />;
    case 'amex': return <AmexIcon />;
    case 'hipercard': return <HipercardIcon />;
    default: return <OtherIcon />;
  }
};
