import React from 'react';
import { 
  ShoppingBag, 
  Coffee, 
  Home, 
  Zap, 
  DollarSign, 
  GraduationCap, 
  HeartPulse, 
  Bus, 
  Briefcase, 
  Gift, 
  TrendingUp,
  Smartphone,
  Plane,
  Car,
  Award,
  MoreHorizontal,
  Send,
  Banknote,
  Utensils,
  Shirt,
  ScanLine,
  Umbrella,
  Book,
  Shield,
  Baby,
  Landmark,
  Brush,
  Cake,
  Calculator,
  Calendar,
  Video,
  Camera,
  Cookie,
  ShoppingCart,
  Coins,
  PawPrint,
  LineChart,
  Church,
  Warehouse,
  Clipboard,
  MessageCircle,
  CreditCard,
  Monitor,
  Gem,
  Dumbbell,
  Mail,
  Smile,
  Glasses,
  BarChart,
  Film,
  Flag,
  Flower2,
  PaintRoller,
  Refrigerator,
  Gamepad2,
  Fuel,
  Gavel,
  Guitar,
  BriefcaseMedical,
  Bed,
  Users,
  Cloud,
  Music,
  Ghost,
  ArrowRightLeft,
  AlertTriangle,
  Building2,
  Heart
} from 'lucide-react';
import { addMonths, format } from 'date-fns';
import { Transaction, TransactionType } from '../types';

export const getCurrentInvoiceMonth = (closingDay?: number): string => {
  const today = new Date();
  const currentDay = today.getDate();
  const effectiveClosingDay = closingDay || 1;
  
  if (currentDay >= effectiveClosingDay) {
    const nextMonth = addMonths(today, 1);
    return format(nextMonth, 'yyyy-MM');
  } else {
    return format(today, 'yyyy-MM');
  }
};

export const getInvoiceTotal = (transactions: Transaction[], creditCardId: string, invoiceMonth: string): number => {
  return transactions
    .filter(t => t.type === TransactionType.CREDIT_CARD_EXPENSE && t.creditCardId === creditCardId && t.invoiceMonth === invoiceMonth)
    .reduce((acc, t) => acc + t.amount, 0);
};

export const getClosedInvoices = (transactions: Transaction[], creditCardId: string, currentInvoiceMonth: string): { invoiceMonth: string, total: number }[] => {
  const cardTransactions = transactions.filter(t => 
    t.type === TransactionType.CREDIT_CARD_EXPENSE && 
    t.creditCardId === creditCardId && 
    t.invoiceMonth && 
    t.invoiceMonth < currentInvoiceMonth
  );
  
  const groups: Record<string, number> = {};
  cardTransactions.forEach(t => {
    if (t.invoiceMonth) {
      if (!groups[t.invoiceMonth]) groups[t.invoiceMonth] = 0;
      groups[t.invoiceMonth] += t.amount;
    }
  });
  
  return Object.entries(groups)
    .map(([invoiceMonth, total]) => ({ invoiceMonth, total }))
    .sort((a, b) => b.invoiceMonth.localeCompare(a.invoiceMonth)); // descending order
};

export const getUsedLimit = (transactions: Transaction[], creditCardId: string, paidInvoices?: Record<string, string>): number => {
  return transactions
    .filter(t => t.type === TransactionType.CREDIT_CARD_EXPENSE && t.creditCardId === creditCardId)
    .reduce((acc, t) => {
      if (t.invoiceMonth && paidInvoices && paidInvoices[t.invoiceMonth]) {
        // This transaction belongs to a paid invoice, don't count towards limit
        return acc;
      }
      return acc + t.amount;
    }, 0);
};

export const getCategoryIcon = (category: string) => {
  const lower = category?.toLowerCase() || '';
  
  // Expenses
  if (lower.includes('alimentação') || lower.includes('mercado') || lower.includes('comida')) return <ShoppingBag size={18} />;
  if (lower.includes('lazer') || lower.includes('restaurante') || lower.includes('cinema')) return <Coffee size={18} />;
  if (lower.includes('casa') || lower.includes('moradia') || lower.includes('aluguel')) return <Home size={18} />;
  if (lower.includes('saúde') || lower.includes('médico') || lower.includes('farmácia')) return <HeartPulse size={18} />;
  if (lower.includes('educação') || lower.includes('curso') || lower.includes('livro')) return <GraduationCap size={18} />;
  if (lower.includes('transporte') || lower.includes('uber') || lower.includes('gasolina')) return <Car size={18} />;
  if (lower.includes('contas') || lower.includes('luz') || lower.includes('água') || lower.includes('internet')) return <Zap size={18} />;
  if (lower.includes('compras') || lower.includes('roupa')) return <ShoppingBag size={18} />;
  if (lower.includes('viagem') || lower.includes('férias')) return <Plane size={18} />;
  if (lower.includes('eletrônicos') || lower.includes('celular')) return <Smartphone size={18} />;
  if (lower.includes('carro') || lower.includes('veículo')) return <Car size={18} />;

  // Income
  if (lower.includes('bonificação')) return <Award size={18} />;
  if (lower.includes('salário') || lower.includes('trabalho')) return <Briefcase size={18} />;
  if (lower.includes('investimento') || lower.includes('rendimento')) return <TrendingUp size={18} />;
  if (lower.includes('freelance')) return <DollarSign size={18} />;
  if (lower.includes('presente') || lower.includes('bônus')) return <Gift size={18} />;
  if (lower.includes('renda extra')) return <Banknote size={18} />;
  if (lower.includes('transferência')) return <Send size={18} />;
  if (lower.includes('pix')) return <Send size={18} />;
  if (lower.includes('outros')) return <MoreHorizontal size={18} />;
  
  return <DollarSign size={18} />;
};

export const getCategoryColor = (category: string) => {
  const lower = category?.toLowerCase() || '';
  
  // Income specific matching
  if (lower.includes('bonificação')) return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
  if (lower.includes('salário')) return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400';
  if (lower.includes('investimento')) return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
  if (lower.includes('freelance')) return 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400';
  if (lower.includes('presente')) return 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400';
  if (lower.includes('renda extra')) return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
  if (lower.includes('transferência')) return 'bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400';
  if (lower.includes('pix')) return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
  if (lower.includes('outros')) return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
  
  // Expenses default mapping
  if (lower.includes('alimentação')) return 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400';
  if (lower.includes('lazer')) return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
  if (lower.includes('casa')) return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
  if (lower.includes('saúde')) return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
  if (lower.includes('educação')) return 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400';
  if (lower.includes('transporte')) return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400';
  if (lower.includes('viagem')) return 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400';
  if (lower.includes('eletrônicos')) return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
  if (lower.includes('carro')) return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
  
  // Default
  return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400';
};

export const getCategoriesForType = (type: 'income' | 'expense', customCategories: any[]) => {
  return customCategories.filter(c => c.type === type).map(c => c.name);
};

// --- Icon Mapping System ---

const ICON_MAP: Record<string, React.FC<{ className?: string, size?: number }>> = {
  // Food & Drink
  'utensils': Utensils,
  'coffee': Coffee,
  'cake': Cake,
  'cookie': Cookie,
  'glass': Coffee, // Fallback/Variant
  
  // Transport
  'car': Car,
  'bus': Bus,
  'plane': Plane,
  'fuel': Fuel,
  
  // Shopping & Items
  'shirt': Shirt,
  'shopping-bag': ShoppingBag,
  'shopping-cart': ShoppingCart,
  'gift': Gift,
  'gem': Gem,
  'flower': Flower2,
  'camera': Camera,
  'gamepad': Gamepad2,
  'music': Music,
  'book': Book,
  'glasses': Glasses,
  
  // Home & Living
  'home': Home,
  'bed': Bed,
  'refrigerator': Refrigerator,
  'umbrella': Umbrella,
  'baby': Baby,
  'paw': PawPrint,
  'brush': Brush,
  'paint-roller': PaintRoller,
  'cloud': Cloud,
  
  // Finance & Work
  'dollar': DollarSign,
  'credit-card': CreditCard,
  'coins': Coins,
  'landmark': Landmark, // Bank
  'briefcase': Briefcase,
  'chart': LineChart,
  'bar-chart': BarChart,
  'trending-up': TrendingUp,
  'calculator': Calculator,
  'clipboard': Clipboard,
  'warehouse': Warehouse,
  'gavel': Gavel,
  
  // Tech & Communication
  'smartphone': Smartphone,
  'monitor': Monitor,
  'video': Video,
  'message': MessageCircle,
  'wifi': Zap,
  'scan': ScanLine,
  
  // Health
  'heart': HeartPulse,
  'medical': BriefcaseMedical,
  'dumbbell': Dumbbell,
  'smile': Smile,
  'ghost': Ghost, // Poop equivalent fun icon
  
  // Misc
  'flag': Flag,
  'shield': Shield,
  'users': Users,
  'church': Church,
  'film': Film,
  'dots': MoreHorizontal,
  
  // Added missing icons
  'graduation-cap': GraduationCap,
  'award': Award,
  'banknote': Banknote,
  'send': Send,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export const renderCategoryIcon = (iconName: string | undefined, className?: string, size: number = 20) => {
  if (!iconName) return <MoreHorizontal className={className} size={size} />;
  const IconComponent = ICON_MAP[iconName] || MoreHorizontal;
  return <IconComponent className={className} size={size} />;
};

export const getCategoryIconName = (category: string): string => {
  const lower = category?.toLowerCase() || '';
  
  // Expenses
  if (lower.includes('alimentação') || lower.includes('mercado') || lower.includes('comida')) return 'shopping-bag';
  if (lower.includes('lazer') || lower.includes('restaurante') || lower.includes('cinema')) return 'coffee';
  if (lower.includes('casa') || lower.includes('moradia') || lower.includes('aluguel')) return 'home';
  if (lower.includes('saúde') || lower.includes('médico') || lower.includes('farmácia')) return 'heart';
  if (lower.includes('educação') || lower.includes('curso') || lower.includes('livro')) return 'graduation-cap';
  if (lower.includes('transporte') || lower.includes('uber') || lower.includes('gasolina')) return 'car';
  if (lower.includes('contas') || lower.includes('luz') || lower.includes('água') || lower.includes('internet')) return 'wifi';
  if (lower.includes('compras') || lower.includes('roupa')) return 'shopping-bag';
  if (lower.includes('viagem') || lower.includes('férias')) return 'plane';
  if (lower.includes('eletrônicos') || lower.includes('celular')) return 'smartphone';
  if (lower.includes('carro') || lower.includes('veículo')) return 'car';

  // Income
  if (lower.includes('bonificação')) return 'award';
  if (lower.includes('salário') || lower.includes('trabalho')) return 'briefcase';
  if (lower.includes('investimento') || lower.includes('rendimento')) return 'trending-up';
  if (lower.includes('freelance')) return 'dollar';
  if (lower.includes('presente') || lower.includes('bônus')) return 'gift';
  if (lower.includes('renda extra')) return 'banknote';
  if (lower.includes('transferência')) return 'send';
  if (lower.includes('pix')) return 'send';
  if (lower.includes('outros')) return 'dots';
  
  return 'dollar';
};

// Custom PIX icon component
export const PixIcon = ({ className, size = 24 }: { className?: string, size?: string | number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2L22 12L12 22L2 12L12 2Z" />
    <path d="M8 8L16 16M16 8L8 16" stroke="white" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const AVAILABLE_TAGS = [
  { id: 'pix', name: 'PIX', icon: PixIcon, color: 'bg-blue-500' },
  { id: 'gastos-fixos', name: 'Gastos Fixos', icon: Calculator, color: 'bg-purple-500' },
  { id: 'transferencias', name: 'Transferências', icon: ArrowRightLeft, color: 'bg-green-500' },
  { id: 'acidentes', name: 'Acidentes', icon: AlertTriangle, color: 'bg-red-500' },
  { id: 'cartao', name: 'Cartão', icon: CreditCard, color: 'bg-yellow-500' },
  { id: 'banco', name: 'Banco', icon: Building2, color: 'bg-gray-500' },
  { id: 'compras', name: 'Compras', icon: ShoppingCart, color: 'bg-pink-500' },
  { id: 'transporte', name: 'Transporte', icon: Car, color: 'bg-blue-600' },
  { id: 'casa', name: 'Casa', icon: Home, color: 'bg-orange-500' },
  { id: 'saude', name: 'Saúde', icon: Heart, color: 'bg-red-600' },
  { id: 'trabalho', name: 'Trabalho', icon: Briefcase, color: 'bg-indigo-500' },
  { id: 'lazer', name: 'Lazer', icon: Umbrella, color: 'bg-teal-500' },
  { id: 'presentes', name: 'Presentes', icon: Gift, color: 'bg-pink-600' },
  { id: 'alimentacao', name: 'Alimentação', icon: Coffee, color: 'bg-amber-500' },
  { id: 'familia', name: 'Família', icon: Users, color: 'bg-green-600' },
  { id: 'viagem', name: 'Viagem', icon: Camera, color: 'bg-purple-600' }
];
