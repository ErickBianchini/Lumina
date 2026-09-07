import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { isAfter, startOfMonth } from 'date-fns';

interface BalancePanelProps {
  currentDate: Date;
}

const BalancePanel: React.FC<BalancePanelProps> = ({ currentDate }) => {
  const [isVisible, setIsVisible] = useState(true);
  const { accounts } = useAccounts();
  const { getHistoricalBalance } = useTransactions();
  
  // Calculate total historical/predicted balance across all accounts individually
  const displayBalance = accounts.reduce((acc, account) => {
    return acc + getHistoricalBalance(account.balance, currentDate, account.id);
  }, 0);

  const isFuture = isAfter(startOfMonth(currentDate), startOfMonth(new Date()));
  const isPast = startOfMonth(currentDate) < startOfMonth(new Date());
  
  let label = 'Saldo atual';
  if (isFuture) label = 'Saldo previsto';
  if (isPast) label = 'Saldo final do mês';

  return (
    <div className="text-center mb-8 mt-2">
      <p className="text-text-secondary dark:text-text-secondary-dark text-sm mb-2 flex items-center justify-center gap-2">
        {label}
        <button onClick={() => setIsVisible(!isVisible)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
          {isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </p>
      <h2 className="text-4xl font-bold text-text-primary dark:text-text-primary-dark">
        {isVisible 
          ? displayBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) 
          : 'R$ ••••••'}
      </h2>
    </div>
  );
};

export default BalancePanel;