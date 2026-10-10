import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccounts } from '../context/AccountContext';
import { useTransactions } from '../hooks/useTransactions';
import { Plus } from 'lucide-react';
import { AccountAvatar } from './transaction/BankIcons';

interface HeaderProps {
  currentDate?: Date;
}

// This component acts as the "Minhas contas" section based on usage in Home
const Header: React.FC<HeaderProps> = ({ currentDate = new Date() }) => {
  const { accounts } = useAccounts();
  const { getHistoricalBalance } = useTransactions();
  const navigate = useNavigate();
  
  // Filter accounts that should be visible on home screen
  const visibleAccounts = accounts.filter(account => account.isVisible !== false);

  if (visibleAccounts.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Minhas contas</h3>
        <button 
          onClick={() => navigate('/accounts')}
          className="text-primary hover:bg-primary/10 p-1 rounded-full transition-colors"
          title="Ver todas as contas"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-800/60">
        {visibleAccounts.map(account => {
          const displayBalance = getHistoricalBalance(account.balance, currentDate, account.id);
          return (
          <div 
            key={account.id} 
            onClick={() => navigate(`/accounts/${account.id}`)}
            className="flex items-center justify-between py-3 px-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                <AccountAvatar account={account} size={40} shape="circulo" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-text-primary dark:text-text-primary-dark group-hover:text-primary transition-colors">
                  {account.name}
                </span>
                <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  {account.type || 'Conta'}
                </span>
              </div>
            </div>
            <span className="font-semibold text-text-primary dark:text-text-primary-dark">
              {displayBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
        )})}
      </div>
    </div>
  );
};

export default Header;
