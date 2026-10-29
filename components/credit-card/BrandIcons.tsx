import React from 'react';
import {
  MastercardIcon as PIMastercard,
  VisaIcon as PIVisa,
  EloIcon as PIElo,
  AmericanExpressIcon as PIAmex,
  HipercardIcon as PIHipercard,
  DinersClubIcon as PIDiners,
  GenericIcon as PIGeneric,
} from 'react-svg-credit-card-payment-icons';

export interface BrandIconProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  format?: 'flat' | 'flatRounded' | 'logo' | 'logoBorder' | 'mono' | 'monoOutline';
}

export const MastercardIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIMastercard format={format} className={className} {...props} />
);

export const VisaIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIVisa format={format} className={className} {...props} />
);

export const EloIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIElo format={format} className={className} {...props} />
);

export const AmexIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIAmex format={format} className={className} {...props} />
);

export const HipercardIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIHipercard format={format} className={className} {...props} />
);

export const DinersIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIDiners format={format} className={className} {...props} />
);

export const OtherIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-5", format = "logo", ...props }) => (
  <PIGeneric format={format} className={className} {...props} />
);

export const CARD_BRANDS = [
  { id: 'mastercard', name: 'Mastercard' },
  { id: 'visa', name: 'Visa' },
  { id: 'elo', name: 'Elo' },
  { id: 'amex', name: 'American Express' },
  { id: 'hipercard', name: 'Hipercard' },
  { id: 'diners', name: 'Diners Club' },
  { id: 'other', name: 'Outra' },
];

export const getBrandIcon = (brandId: string, options?: BrandIconProps | number) => {
  const brand = (brandId || '').toLowerCase();
  const props: BrandIconProps = typeof options === 'number' ? { className: 'w-9 h-6' } : (options || {});
  switch (brand) {
    case 'mastercard': return <MastercardIcon {...props} />;
    case 'visa': return <VisaIcon {...props} />;
    case 'elo': return <EloIcon {...props} />;
    case 'amex':
    case 'americanexpress':
    case 'american express': return <AmexIcon {...props} />;
    case 'hipercard':
    case 'hiper': return <HipercardIcon {...props} />;
    case 'diners':
    case 'dinersclub':
    case 'diners club': return <DinersIcon {...props} />;
    default: return <OtherIcon {...props} />;
  }
};

export const getCardGradient = (bankIdentifier?: string, cardName?: string): string => {
  const str = `${bankIdentifier || ''} ${cardName || ''}`.toLowerCase().trim();

  if (str.includes('nubank') || str.includes('nu')) {
    return 'bg-gradient-to-br from-[#820AD1] via-[#5F0799] to-[#3B0063] border-[#A855F7]/30';
  }
  if (str.includes('inter')) {
    return 'bg-gradient-to-br from-[#FF7A00] via-[#E06300] to-[#9A3B00] border-[#FF9838]/30';
  }
  if (str.includes('itau') || str.includes('itaú')) {
    return 'bg-gradient-to-br from-[#EC7000] via-[#C25200] to-[#132952] border-[#FF8C24]/30';
  }
  if (str.includes('bradesco')) {
    return 'bg-gradient-to-br from-[#CC092F] via-[#9E0523] to-[#630114] border-[#FF3358]/30';
  }
  if (str.includes('santander')) {
    return 'bg-gradient-to-br from-[#EC0000] via-[#B80000] to-[#750000] border-[#FF4D4D]/30';
  }
  if (str.includes('caixa')) {
    return 'bg-gradient-to-br from-[#005CA9] via-[#00447F] to-[#00284D] border-[#38bdf8]/30';
  }
  if (str.includes('bancodobrasil') || str.includes('bb') || str.includes('banco do brasil')) {
    return 'bg-gradient-to-br from-[#0038A8] via-[#002675] to-[#001340] border-[#3B73E6]/30';
  }
  if (str.includes('picpay')) {
    return 'bg-gradient-to-br from-[#11C76F] via-[#0B9452] to-[#055930] border-[#38E390]/30';
  }
  if (str.includes('mercadopago') || str.includes('mercado pago')) {
    return 'bg-gradient-to-br from-[#009EE3] via-[#0077B6] to-[#023E8A] border-[#38BDF8]/30';
  }
  if (str.includes('cora')) {
    return 'bg-gradient-to-br from-[#FE3C7B] via-[#C41E56] to-[#780930] border-[#FF6699]/30';
  }
  if (str.includes('neon')) {
    return 'bg-gradient-to-br from-[#00A5CF] via-[#007A99] to-[#004A61] border-[#66F0FF]/30';
  }
  if (str.includes('next')) {
    return 'bg-gradient-to-br from-[#00B862] via-[#008A49] to-[#00522B] border-[#34D399]/30';
  }
  if (str.includes('digio')) {
    return 'bg-gradient-to-br from-[#002D72] via-[#001E4D] to-[#001029] border-[#3B82F6]/30';
  }
  if (str.includes('pan')) {
    return 'bg-gradient-to-br from-[#00A3E0] via-[#00729E] to-[#1A1F2C] border-[#38BDF8]/30';
  }
  if (str.includes('c6')) {
    return 'bg-gradient-to-br from-[#334155] via-[#1E293B] to-[#0F172A] border-slate-400/20';
  }
  if (str.includes('btg')) {
    return 'bg-gradient-to-br from-[#1E3A8A] via-[#172554] to-[#0B1120] border-blue-400/20';
  }
  if (str.includes('xp')) {
    return 'bg-gradient-to-br from-[#3F3F46] via-[#27272A] to-[#18181B] border-amber-400/30';
  }
  if (str.includes('pagbank') || str.includes('pagseguro')) {
    return 'bg-gradient-to-br from-[#00A859] via-[#00753E] to-[#004223] border-[#26CD7D]/30';
  }
  if (str.includes('sicoob')) {
    return 'bg-gradient-to-br from-[#003641] via-[#006B68] to-[#00242B] border-[#2DD4BF]/30';
  }
  if (str.includes('sicredi')) {
    return 'bg-gradient-to-br from-[#3FA110] via-[#2D750B] to-[#1A4705] border-[#4ADE80]/30';
  }
  if (str.includes('safra')) {
    return 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#090D16] border-[#D4AF37]/30';
  }
  if (str.includes('wise')) {
    return 'bg-gradient-to-br from-[#163300] via-[#1F4A00] to-[#0D1F00] border-[#9FE870]/30';
  }
  if (str.includes('nomad')) {
    return 'bg-gradient-to-br from-[#CA8A04] via-[#A16207] to-[#422006] border-[#FACC15]/30';
  }

  // Default colorful indigo/violet gradient when colorful mode is active
  return 'bg-gradient-to-br from-[#4F46E5] via-[#3730A3] to-[#1E1B4B] border-indigo-400/30';
};


