import React from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface TransactionSummaryProps {
  currentDate: Date;
  showCards?: boolean;
}

const TransactionSummary: React.FC<TransactionSummaryProps> = ({ currentDate }) => {
  const { calculateMonthlyBalance, allTransactions } = useTransactions();
  const { income, expense } = calculateMonthlyBalance(allTransactions, currentDate);

  return (
    <div className="flex gap-4 mb-6">
      <div className="flex-1 bg-green-100 dark:bg-green-900/20 rounded-2xl p-4 flex flex-col justify-between h-32">
        <div className="flex justify-between items-start">
          <span className="p-2 bg-white dark:bg-white/10 rounded-full text-green-600 dark:text-green-400">
            <TrendingUp size={20} />
          </span>
        </div>
        <div>
          <p className="text-sm text-green-700 dark:text-green-300 font-medium mb-1">Receitas</p>
          <p className="text-lg font-bold text-green-700 dark:text-green-300">
            {income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
        </div>
      </div>

      <div className="flex-1 bg-red-100 dark:bg-red-900/20 rounded-2xl p-4 flex flex-col justify-between h-32">
        <div className="flex justify-between items-start">
          <span className="p-2 bg-white dark:bg-white/10 rounded-full text-red-600 dark:text-red-400">
            <TrendingDown size={20} />
          </span>
        </div>
        <div>
          <p className="text-sm text-red-700 dark:text-red-300 font-medium mb-1">Despesas</p>
          <p className="text-lg font-bold text-red-700 dark:text-red-300">
            {expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransactionSummary;