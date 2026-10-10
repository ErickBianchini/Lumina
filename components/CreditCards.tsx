import React, { useState } from 'react';
import { useCreditCards } from '../context/CreditCardContext';
import { useTransactions } from '../hooks/useTransactions';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import { getCurrentInvoiceMonth, getInvoiceTotal, getUsedLimit } from '../utils/transactionUtils';

const CreditCards: React.FC = () => {
  const { creditCards, deleteCreditCard } = useCreditCards();
  const { allTransactions } = useTransactions();
  const navigate = useNavigate();
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null);

  const confirmDeleteCard = () => {
    if (deleteCardId) {
      deleteCreditCard(deleteCardId);
      setDeleteCardId(null);
    }
  };

  return (
    <div className="mb-2 md:mb-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Cartões de crédito</h3>
        <button 
          onClick={() => navigate('/cards')}
          className="text-primary text-sm font-medium hover:opacity-80"
        >
          Ver todos
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
        {creditCards.map(card => {
          const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
          
          const currentInvoiceMonth = getCurrentInvoiceMonth(card.closingDay);
          const currentValue = getInvoiceTotal(allTransactions, card.id, currentInvoiceMonth);
          const usedLimitValue = getUsedLimit(allTransactions, card.id, card.paidInvoices);
          const percent = Math.min(100, (usedLimitValue / limitValue) * 100);
          
          return (
            <div 
              key={card.id}
              onClick={() => navigate('/cards')}
              className="min-w-[280px] bg-gradient-to-br from-gray-800 to-black rounded-2xl p-5 text-white shadow-lg cursor-pointer transform transition-transform hover:scale-[1.02] group"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-5 bg-white/20 rounded-sm"></div>
                  <span className="font-medium">{card.description}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteCardId(card.id);
                    }}
                    className="text-white/40 hover:text-red-400 transition-colors p-1"
                    title="Excluir cartão"
                  >
                    <Trash2 size={16} />
                  </button>
                  <span className="italic font-bold opacity-80">{card.brand.toUpperCase()}</span>
                </div>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-gray-300">Fatura atual</p>
                <p className="text-2xl font-bold">
                  R$ {currentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <div className="w-full bg-white/20 rounded-full h-1.5 mt-2">
                  <div 
                    className="bg-primary h-1.5 rounded-full transition-all duration-700"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-gray-400">
                    Limite disponível: R$ {(limitValue - usedLimitValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-400">{Math.round(percent)}%</p>
                </div>
              </div>
            </div>
          );
        })}
        
        {/* Add Card Button Placeholder */}
        <div 
          onClick={() => navigate('/cards')}
          className="min-w-[60px] flex items-center justify-center bg-gray-100 dark:bg-white/5 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 cursor-pointer hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
        >
          <span className="text-2xl text-gray-400">+</span>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteCardId}
        onOpenChange={(open) => !open && setDeleteCardId(null)}
        title="Excluir Cartão"
        description="Tem certeza que deseja excluir este cartão? Esta ação não pode ser desfeita."
        onConfirm={confirmDeleteCard}
      />
    </div>
  );
};

export default CreditCards;