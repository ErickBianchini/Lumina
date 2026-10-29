import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getBrandIcon } from './BrandIcons';
import { Trash2, Clock } from 'lucide-react';

interface CreditCardDisplayProps {
  cardId: string;
  cardName: string;
  brandName: string;
  currentValue: number;
  usedLimitValue?: number;
  limitValue: number;
  dueDate: string;
  invoiceMonth?: string;
  accountName?: string;
  onDelete?: (id: string) => void;
  isClosedInvoice?: boolean;
  paidDate?: string;
  onPayInvoice?: () => void;
}

const CreditCardDisplay: React.FC<CreditCardDisplayProps> = ({
  cardId,
  cardName,
  brandName,
  currentValue,
  usedLimitValue,
  limitValue,
  dueDate,
  invoiceMonth,
  accountName,
  onDelete,
  isClosedInvoice,
  paidDate,
  onPayInvoice
}) => {
  const navigate = useNavigate();
  const limitToUse = usedLimitValue !== undefined ? usedLimitValue : currentValue;
  const percent = Math.min(100, (limitToUse / limitValue) * 100);

  const handleCardClick = () => {
    navigate(invoiceMonth ? `/cards/${cardId}?month=${invoiceMonth}` : `/cards/${cardId}`);
  };

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white dark:bg-white/5 rounded-2xl p-5 mb-4 shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden transition-colors group cursor-pointer hover:border-gray-200 dark:hover:border-gray-700"
    >
       {/* Header */}
       <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-7 bg-gradient-to-br from-gray-700 to-black rounded-md flex items-center justify-center shadow-md">
                <div className="w-6 h-4 border border-white/30 rounded-sm opacity-50"></div>
             </div>
             <div>
               <h3 className="font-semibold text-text-primary dark:text-text-primary-dark text-lg leading-tight">{cardName}</h3>
               <p className="text-xs text-text-secondary dark:text-text-secondary-dark capitalize opacity-80">
                 {brandName} Gold {accountName ? ` • ${accountName}` : ''}
               </p>
             </div>
          </div>
          <div className="flex items-center gap-3">
            {onDelete && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(cardId);
                }}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                title="Excluir cartão"
              >
                <Trash2 size={18} />
              </button>
            )}
            <div className="scale-125 origin-right">
              {getBrandIcon(brandName)}
            </div>
          </div>
       </div>

       {/* Invoice Info */}
       <div className="mb-5 flex justify-between items-end">
         <div>
           <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-1 font-medium">{isClosedInvoice ? 'Fatura fechada' : 'Fatura atual'}</p>
           <div className="flex items-baseline gap-1">
              <span className="text-base font-medium text-primary">R$</span>
              <span className="text-3xl font-bold text-text-primary dark:text-text-primary-dark tracking-tight">
                {currentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
           </div>
           <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1 flex items-center gap-1">
             <span className={`w-1.5 h-1.5 rounded-full ${isClosedInvoice ? 'bg-orange-500' : 'bg-red-500'}`}></span>
             Vencimento {dueDate}
           </p>
         </div>
         {isClosedInvoice && (
           <div className="ml-4">
             {paidDate ? (
               <div className="flex flex-col items-end">
                 <span className="text-green-500 font-semibold text-sm">Fatura paga</span>
                 <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                   em {new Date(paidDate).toLocaleDateString('pt-BR')}
                 </span>
               </div>
             ) : (
               <button 
                 onClick={(e) => {
                   e.stopPropagation();
                   onPayInvoice?.();
                 }}
                 className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
               >
                 Marcar como paga
               </button>
             )}
           </div>
         )}
       </div>

       {/* Limit Bar */}
       {!isClosedInvoice && (
       <div>
         <div className="flex justify-between text-xs text-text-secondary dark:text-text-secondary-dark mb-2 font-medium">
           <span>Limite utilizado</span>
           <span>{Math.round(percent)}%</span>
         </div>
         <div className="w-full bg-gray-100 dark:bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
           <div 
             className="bg-primary h-full rounded-full transition-all duration-700 ease-out" 
             style={{ width: `${percent}%` }}
           />
         </div>
         <div className="flex justify-between text-xs mt-2">
           <span className="text-text-secondary dark:text-text-secondary-dark">Disponível: <span className="font-semibold text-text-primary dark:text-text-primary-dark">R$ {(limitValue - limitToUse).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></span>
           <span className="text-text-secondary dark:text-text-secondary-dark">Total: R$ {limitValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
         </div>
       </div>
       )}
    </div>
  );
};

export default CreditCardDisplay;