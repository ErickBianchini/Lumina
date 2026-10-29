import React from 'react';
import { useCreditCards } from '../context/CreditCardContext';
import { useAccounts } from '../context/AccountContext';
import { useTransactions } from '../hooks/useTransactions';
import { useSettings } from '../context/SettingsContext';
import { useNavigate } from 'react-router-dom';
import { Building2, Palette } from 'lucide-react';
import { getCurrentInvoiceMonth, getInvoiceTotal, getUsedLimit } from '../utils/transactionUtils';
import { getBrandIcon, getCardGradient } from './credit-card/BrandIcons';
import { AccountAvatar } from './transaction/BankIcons';

const CreditCards: React.FC = () => {
  const { creditCards } = useCreditCards();
  const { accounts } = useAccounts();
  const { allTransactions } = useTransactions();
  const { creditCardTheme, setCreditCardTheme } = useSettings();
  const navigate = useNavigate();

  const isColorful = creditCardTheme === 'colorful';

  return (
    <div className="mb-2 md:mb-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Cartões de crédito</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCreditCardTheme(isColorful ? 'default' : 'colorful')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-white/10 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary transition-colors"
            title={isColorful ? 'Mudar para cor padrão' : 'Mudar para cartões coloridos'}
          >
            <Palette size={13} className={isColorful ? 'text-primary' : ''} />
            <span>{isColorful ? 'Colorido' : 'Padrão'}</span>
          </button>
          <button 
            onClick={() => navigate('/cards')}
            className="text-primary text-sm font-medium hover:opacity-80"
          >
            Ver todos
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
        {creditCards.map(card => {
          const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
          const account = accounts.find(a => a.id === card.accountId);
          
          const currentInvoiceMonth = getCurrentInvoiceMonth(card.closingDay);
          const currentValue = getInvoiceTotal(allTransactions, card.id, currentInvoiceMonth);
          const usedLimitValue = getUsedLimit(allTransactions, card.id, card.paidInvoices);
          const percent = Math.min(100, (usedLimitValue / limitValue) * 100);
          
          const bankIdentifier = account?.photoUrl?.startsWith('bank:') 
            ? account.photoUrl.replace('bank:', '') 
            : account?.name;
          const cardGradient = getCardGradient(bankIdentifier, card.description);

          const cardThemeClasses = isColorful
            ? `${cardGradient} text-white border shadow-md shadow-black/10 dark:shadow-black/40`
            : 'bg-gradient-to-br from-white via-[#F8FAFC] to-[#F1F5F9] dark:from-gray-800 dark:via-gray-900 dark:to-black text-gray-900 dark:text-white border border-gray-200/80 dark:border-white/10 shadow-sm dark:shadow-md dark:shadow-black/40';

          return (
            <div 
              key={card.id}
              onClick={() => navigate(`/cards/${card.id}`)}
              className={`min-w-[290px] ${cardThemeClasses} rounded-2xl p-5 cursor-pointer transform transition-all hover:scale-[1.02] group`}
            >
              {/* Header: Bank logo (compact square) + Card Name & Type on Left, Brand Logo on Right */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Bank Logo Container (compact square) */}
                  <div className={`w-6.5 h-6.5 rounded-md overflow-hidden flex items-center justify-center shrink-0 shadow-sm ${
                    isColorful
                      ? 'border border-white/15 bg-white/10'
                      : 'border border-gray-200/80 dark:border-white/10 bg-gray-100 dark:bg-white/10'
                  }`}>
                    {account ? (
                      <AccountAvatar account={account} size={26} shape="quadrado" className="w-full h-full object-cover [&>svg]:w-full [&>svg]:h-full" />
                    ) : (
                      <Building2 size={13} className={isColorful ? 'text-white/80' : 'text-gray-500 dark:text-white/80'} />
                    )}
                  </div>

                  {/* Card Description & Card Type Subtitle */}
                  <div className="flex flex-col min-w-0">
                    <span className={`font-semibold text-sm leading-tight truncate ${
                      isColorful ? 'text-white' : 'text-gray-900 dark:text-white'
                    }`}>
                      {card.description}
                    </span>
                    <span className={`text-[11px] font-medium mt-0.5 truncate ${
                      isColorful ? 'text-white/80' : 'text-gray-500 dark:text-gray-300 opacity-90'
                    }`}>
                      {card.brand.toLowerCase() === 'mastercard' ? 'Mastercard Gold' :
                       card.brand.toLowerCase() === 'visa' ? 'Visa Platinum' :
                       card.brand.toLowerCase() === 'elo' ? 'Elo Nanquim' :
                       card.brand.toLowerCase() === 'amex' ? 'Amex Gold' :
                       `${card.brand.charAt(0).toUpperCase() + card.brand.slice(1)} Gold`}
                    </span>
                  </div>
                </div>

                {/* Card Brand Logo */}
                <div className={`flex items-center justify-center p-1 rounded-md shrink-0 ml-2 ${
                  isColorful
                    ? 'bg-white/10 border border-white/10'
                    : 'bg-gray-100 dark:bg-white/10 border border-gray-200/60 dark:border-white/5'
                }`}>
                  {getBrandIcon(card.brand, { className: "w-7 h-4.5" })}
                </div>
              </div>
              
              <div className="space-y-1">
                <p className={`text-xs ${isColorful ? 'text-white/80' : 'text-gray-500 dark:text-gray-300'}`}>
                  Fatura atual
                </p>
                <p className={`text-2xl font-bold ${isColorful ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                  R$ {currentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <div className={`w-full rounded-full h-1.5 mt-2 ${
                  isColorful ? 'bg-white/25' : 'bg-gray-200 dark:bg-white/20'
                }`}>
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-700 ${
                      isColorful ? 'bg-white' : 'bg-primary'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className={`text-xs ${isColorful ? 'text-white/75' : 'text-gray-500 dark:text-gray-400'}`}>
                    Limite disponível: R$ {(limitValue - usedLimitValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className={`text-xs ${isColorful ? 'text-white/75' : 'text-gray-500 dark:text-gray-400'}`}>
                    {Math.round(percent)}%
                  </p>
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
    </div>
  );
};

export default CreditCards;