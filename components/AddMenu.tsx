import React from 'react';
import { 
  ArrowUpCircle, 
  Clock, 
  CreditCard, 
  RefreshCw, 
  Diamond, 
  AlertCircle, 
  ArrowDownCircle, 
  X 
} from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionType } from '../types';

const AddMenu: React.FC = () => {
  const { setIsAddMenuOpen, setTransactionType } = useTransactions();

  const handleSelectType = (type: TransactionType) => {
    setTransactionType(type);
    setIsAddMenuOpen(false);
  };

  const menuItems = [
    { icon: ArrowUpCircle, label: 'Receita', color: 'text-green-500', type: TransactionType.INCOME },
    { icon: Clock, label: 'À receber', color: 'text-primary', type: TransactionType.INCOME },
    { icon: CreditCard, label: 'Despesa cartão', color: 'text-primary', type: TransactionType.CREDIT_CARD_EXPENSE },
    { icon: RefreshCw, label: 'Transferência', color: 'text-gray-600 dark:text-gray-300', type: TransactionType.TRANSFER },
    { icon: Diamond, label: 'PIX', color: 'text-green-500', type: TransactionType.EXPENSE },
    { icon: AlertCircle, label: 'À pagar', color: 'text-red-500', type: TransactionType.EXPENSE },
    { icon: ArrowDownCircle, label: 'Despesa', color: 'text-red-500', type: TransactionType.EXPENSE },
  ];

  // Split items into rows for layout similar to screenshot
  const row1 = menuItems.slice(0, 4);
  const row2 = menuItems.slice(4, 7);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px] flex flex-col items-center justify-end pb-8 animate-in fade-in duration-200">
      <div className="w-full max-w-lg px-4 mb-10 flex flex-col items-center gap-8 animate-in slide-in-from-bottom-10 duration-300">
        
        {/* First Row */}
        <div className="flex justify-center gap-3 w-full">
          {row1.map((item, index) => (
            <button 
              key={index}
              onClick={() => handleSelectType(item.type)}
              className="flex flex-col items-center gap-2 group w-20"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-200">
                <item.icon className={`w-7 h-7 ${item.color}`} strokeWidth={1.5} />
              </div>
              <span className="text-white text-xs font-medium text-center leading-tight">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Second Row */}
        <div className="flex justify-center gap-3 w-full">
          {row2.map((item, index) => (
            <button 
              key={index}
              onClick={() => handleSelectType(item.type)}
              className="flex flex-col items-center gap-2 group w-20"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-200">
                <item.icon className={`w-7 h-7 ${item.color}`} strokeWidth={1.5} />
              </div>
              <span className="text-white text-xs font-medium text-center leading-tight">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Close Button */}
      <button 
        onClick={() => setIsAddMenuOpen(false)}
        className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors"
      >
        <X className="w-8 h-8 text-white" strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default AddMenu;