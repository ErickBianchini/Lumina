import React, { useMemo } from 'react';
import { Building2 } from 'lucide-react';
import { svgBanco, obterPreset, listarBancos } from '@edusites/bancos-brasil';

export interface BankMetadata {
  id: string;
  name: string;
  shortName?: string;
  category: 'popular' | 'digital' | 'traditional' | 'invest' | 'payment' | 'other';
  color?: string;
}

// Friendly names and categorizations for all 41 banks in @edusites/bancos-brasil
export const BANK_DIRECTORY: Record<string, { name: string; shortName?: string; category: BankMetadata['category'] }> = {
  nubank: { name: 'Nubank', shortName: 'Nu', category: 'popular' },
  inter: { name: 'Banco Inter', shortName: 'Inter', category: 'popular' },
  itau: { name: 'Itaú', shortName: 'Itaú', category: 'popular' },
  bradesco: { name: 'Bradesco', shortName: 'Bradesco', category: 'popular' },
  santander: { name: 'Santander', shortName: 'Santander', category: 'popular' },
  caixa: { name: 'Caixa Econômica', shortName: 'Caixa', category: 'popular' },
  bancodobrasil: { name: 'Banco do Brasil', shortName: 'BB', category: 'popular' },
  c6: { name: 'C6 Bank', shortName: 'C6', category: 'popular' },
  picpay: { name: 'PicPay', shortName: 'PicPay', category: 'popular' },
  mercadopago: { name: 'Mercado Pago', shortName: 'MP', category: 'popular' },
  pagbank: { name: 'PagBank', shortName: 'PagBank', category: 'popular' },
  
  // Digital banks & Fintechs
  cora: { name: 'Cora', shortName: 'Cora', category: 'digital' },
  neon: { name: 'Neon', shortName: 'Neon', category: 'digital' },
  next: { name: 'Next', shortName: 'Next', category: 'digital' },
  digio: { name: 'Digio', shortName: 'Digio', category: 'digital' },
  pan: { name: 'Banco Pan', shortName: 'Pan', category: 'digital' },
  bs2: { name: 'Banco BS2', shortName: 'BS2', category: 'digital' },
  bv: { name: 'Banco BV', shortName: 'BV', category: 'digital' },
  original: { name: 'Banco Original', shortName: 'Original', category: 'digital' },
  efibank: { name: 'Efí Bank (Gerencianet)', shortName: 'Efí', category: 'digital' },
  agibank: { name: 'Agibank', shortName: 'Agi', category: 'digital' },
  bmg: { name: 'Banco BMG', shortName: 'BMG', category: 'digital' },
  mercantil: { name: 'Banco Mercantil', shortName: 'Mercantil', category: 'digital' },
  ngcash: { name: 'NG.CASH', shortName: 'NG.CASH', category: 'digital' },
  
  // Cooperatives & Traditional
  sicoob: { name: 'Sicoob', shortName: 'Sicoob', category: 'traditional' },
  sicredi: { name: 'Sicredi', shortName: 'Sicredi', category: 'traditional' },
  safra: { name: 'Banco Safra', shortName: 'Safra', category: 'traditional' },
  
  // Investments & Global accounts
  btg: { name: 'BTG Pactual', shortName: 'BTG', category: 'invest' },
  xp: { name: 'XP Investimentos', shortName: 'XP', category: 'invest' },
  rico: { name: 'Rico Investimentos', shortName: 'Rico', category: 'invest' },
  wise: { name: 'Wise', shortName: 'Wise', category: 'invest' },
  nomad: { name: 'Nomad', shortName: 'Nomad', category: 'invest' },
  avenue: { name: 'Avenue', shortName: 'Avenue', category: 'invest' },
  revolut: { name: 'Revolut', shortName: 'Revolut', category: 'invest' },
  
  // Payment gateways & Acquirers
  infinitepay: { name: 'InfinitePay', shortName: 'Infinite', category: 'payment' },
  stone: { name: 'Stone', shortName: 'Stone', category: 'payment' },
  ton: { name: 'Ton', shortName: 'Ton', category: 'payment' },
  asaas: { name: 'Asaas', shortName: 'Asaas', category: 'payment' },
  iugu: { name: 'Iugu', shortName: 'Iugu', category: 'payment' },
  paypal: { name: 'PayPal', shortName: 'PayPal', category: 'payment' },
  stripe: { name: 'Stripe', shortName: 'Stripe', category: 'payment' },
};

export interface BankLogoProps {
  bankId: string;
  size?: number;
  format?: 'circulo' | 'quadrado' | 'sem';
  className?: string;
}

export const BankLogo: React.FC<BankLogoProps> = ({ 
  bankId, 
  size = 48, 
  format = 'circulo',
  className = '' 
}) => {
  const normalizedId = String(bankId || '').toLowerCase().trim().replace(/^bank:/, '');

  const svgHtml = useMemo(() => {
    try {
      return svgBanco({
        nome: normalizedId,
        formato: format,
        tamanho: size,
      });
    } catch {
      return null;
    }
  }, [normalizedId, format, size]);

  if (!svgHtml) {
    const preset = obterPreset(normalizedId);
    return (
      <div 
        className={`w-full h-full rounded-full flex items-center justify-center ${className}`}
        style={{ backgroundColor: preset?.fundo || '#374151' }}
      >
        <Building2 size={Math.round(size * 0.45)} className="text-white/80" />
      </div>
    );
  }

  return (
    <div 
      className={`w-full h-full flex items-center justify-center shrink-0 [&>svg]:w-full [&>svg]:h-full [&>svg]:block ${className}`}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export const OtherBankIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <div className="w-full h-full bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
    <Building2 size={size} className="text-gray-500 dark:text-gray-400" />
  </div>
);

// Reusable component for displaying account avatar everywhere consistently
export interface AccountAvatarProps {
  account: {
    name: string;
    photoUrl?: string | null;
    color?: string;
  };
  size?: number;
  className?: string;
  shape?: 'circulo' | 'quadrado' | 'sem';
}

export const AccountAvatar: React.FC<AccountAvatarProps> = ({
  account,
  size = 48,
  className = '',
  shape = 'circulo'
}) => {
  const { name, photoUrl, color } = account;
  const roundedClass = shape === 'circulo' ? 'rounded-full' : shape === 'quadrado' ? 'rounded-md' : 'rounded-none';

  if (photoUrl && photoUrl.startsWith('bank:')) {
    const bankId = photoUrl.replace('bank:', '');
    return (
      <div className={`w-full h-full flex items-center justify-center overflow-hidden ${roundedClass} ${className}`}>
        <BankLogo bankId={bankId} size={size} format={shape === 'sem' ? 'sem' : shape === 'quadrado' ? 'quadrado' : 'circulo'} className="w-full h-full" />
      </div>
    );
  }

  if (photoUrl && (photoUrl.startsWith('http') || photoUrl.startsWith('data:') || photoUrl.startsWith('blob:'))) {
    return (
      <div className={`w-full h-full overflow-hidden ${roundedClass} ${className}`}>
        <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }

  // Fallback with initials and background color
  const initials = name ? (name.length > 2 ? name.substring(0, 2).toUpperCase() : name.toUpperCase()) : 'CO';
  return (
    <div 
      className={`w-full h-full flex items-center justify-center font-bold text-white shadow-sm ${roundedClass} ${className}`}
      style={{ backgroundColor: color || '#6b7280', fontSize: Math.max(10, Math.round(size * 0.35)) }}
    >
      {initials}
    </div>
  );
};

// Generate structured list of all banks from @edusites/bancos-brasil
const rawBankIds = listarBancos();

export const ALL_BANKS: (BankMetadata & { icon: React.ReactNode })[] = [
  ...rawBankIds.map((id) => {
    const meta = BANK_DIRECTORY[id] || {
      name: id.charAt(0).toUpperCase() + id.slice(1),
      shortName: id,
      category: 'digital' as const,
    };
    const preset = obterPreset(id);
    return {
      id,
      name: meta.name,
      shortName: meta.shortName,
      category: meta.category,
      color: preset?.fundo || '#4b5563',
      icon: <BankLogo bankId={id} size={48} format="circulo" />
    };
  }),
  {
    id: 'other',
    name: 'Outro Banco',
    shortName: 'Outro',
    category: 'other' as const,
    color: '#6b7280',
    icon: <OtherBankIcon size={22} />
  }
];

// Popular banks curated for fast access
export const POPULAR_BANKS = ALL_BANKS.filter(b => b.category === 'popular');

// Legacy compatibility for components using BANKS array
export const BANKS = ALL_BANKS;

export const getBankIcon = (bankId: string, size = 48) => {
  if (!bankId || bankId === 'other') {
    return <OtherBankIcon size={Math.round(size * 0.45)} />;
  }
  return <BankLogo bankId={bankId} size={size} format="circulo" />;
};

export const getBankInfo = (bankId: string) => {
  const normalizedId = String(bankId || '').toLowerCase().trim().replace(/^bank:/, '');
  const bank = ALL_BANKS.find(b => b.id === normalizedId);
  const preset = obterPreset(normalizedId);
  return {
    ...bank,
    preset,
    color: preset?.fundo || bank?.color || '#6b7280',
    name: bank?.name || (normalizedId ? normalizedId.charAt(0).toUpperCase() + normalizedId.slice(1) : 'Conta')
  };
};
