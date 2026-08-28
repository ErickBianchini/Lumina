import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';

interface BalancePanelProps {
  currentDate: Date;
}

const BalancePanel: React.FC<BalancePanelProps> = () => {
  const [isVisible, setIsVisible] = useState(true);
  const { accounts } = useAccounts();
  
  // Calculate total across all accounts
  const totalBalance = accounts.reduce((acc, account) => acc + account.balance, 0);

  return (
    <div className="text-center mb-8 mt-2">
      <p className="text-text-secondary dark:text-text-secondary-dark text-sm mb-2 flex items-center justify-center gap-2">
        Saldo atual
        <button onClick={() => setIsVisible(!isVisible)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
          {isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </p>
      <h2 className="text-4xl font-bold text-text-primary dark:text-text-primary-dark">
        {isVisible 
          ? totalBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) 
          : 'R$ ••••••'}
      </h2>
    </div>
  );
};

export default BalancePanel;