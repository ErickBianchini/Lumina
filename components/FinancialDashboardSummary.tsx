import React from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { useLanguage } from '../context/LanguageContext';
import { Wallet, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export const FinancialDashboardSummary: React.FC = () => {
  const { allTransactions, currentDate, calculateMonthlyBalance } = useTransactions();
  const { accounts } = useAccounts();
  const { t } = useLanguage();

  const totalAccountBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
  const monthlyBalance = calculateMonthlyBalance(allTransactions, currentDate);

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Wallet size={24} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark font-medium">{t('Saldo Total')}</p>
          <h4 className="text-lg font-bold text-text-primary dark:text-text-primary-dark truncate">
            {formatCurrency(totalAccountBalance)}
          </h4>
        </div>
      </div>

      <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <TrendingUp size={24} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark font-medium">{t('Receitas do Mês')}</p>
          <h4 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 truncate">
            {formatCurrency(monthlyBalance.income)}
          </h4>
        </div>
      </div>

      <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
          <TrendingDown size={24} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark font-medium">{t('Despesas do Mês')}</p>
          <h4 className="text-lg font-bold text-rose-600 dark:text-rose-400 truncate">
            {formatCurrency(monthlyBalance.expense)}
          </h4>
        </div>
      </div>

      <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
          <DollarSign size={24} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark font-medium">{t('Balanço do Mês')}</p>
          <h4 className={`text-lg font-bold truncate ${monthlyBalance.total >= 0 ? 'text-text-primary dark:text-text-primary-dark' : 'text-rose-500'}`}>
            {formatCurrency(monthlyBalance.total)}
          </h4>
        </div>
      </div>
    </div>
  );
};

export default FinancialDashboardSummary;
