import React, { useState, useMemo } from 'react';
import { ArrowLeft, Landmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MonthSelector from './activity/MonthSelector';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { useCreditCards } from '../context/CreditCardContext';
import { TransactionType, Transaction } from '../types';
import { getCategoryIcon, getCategoryColor } from '../utils/transactionUtils';
import { AccountAvatar } from './transaction/BankIcons';
import { getBrandIcon } from './credit-card/BrandIcons';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, format } from 'date-fns';

const MonthlyBalance = () => {
  const navigate = useNavigate();
  const { allTransactions } = useTransactions();
  const { accounts } = useAccounts();
  const { creditCards } = useCreditCards();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<'categoria' | 'conta'>('categoria');

  // Filter transactions for the current month
  const monthlyTransactions = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const currentMonthStr = format(currentDate, 'yyyy-MM');

    return allTransactions.filter(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        return t.invoiceMonth === currentMonthStr;
      }
      const tDate = parseISO(t.date);
      return isWithinInterval(tDate, { start, end });
    });
  }, [allTransactions, currentDate]);

  // Total balance computation
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    monthlyTransactions.forEach(t => {
      if (t.type === TransactionType.INCOME) inc += t.amount;
      if (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) exp += t.amount;
    });
    return { totalIncome: inc, totalExpense: exp, balance: inc - exp };
  }, [monthlyTransactions]);

  // Compute by Category
  const categoryBalances = useMemo(() => {
    const incomes: Record<string, number> = {};
    const expenses: Record<string, number> = {};

    monthlyTransactions.forEach(t => {
      if (t.type === TransactionType.INCOME) {
        incomes[t.category] = (incomes[t.category] || 0) + t.amount;
      } else if (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) {
        expenses[t.category] = (expenses[t.category] || 0) + t.amount;
      }
    });

    return {
      incomes: Object.entries(incomes).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount),
      expenses: Object.entries(expenses).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount)
    };
  }, [monthlyTransactions]);

  // Compute by Account
  const accountBalances = useMemo(() => {
    const incomes: Record<string, number> = {};
    const expenses: Record<string, number> = {};

    monthlyTransactions.forEach(t => {
      let key = '';
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.creditCardId) {
        key = `cc_${t.creditCardId}`;
      } else if (t.accountId) {
        key = `acc_${t.accountId}`;
      } else {
        key = 'unknown';
      }

      if (t.type === TransactionType.INCOME) {
        incomes[key] = (incomes[key] || 0) + t.amount;
      } else if (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) {
        expenses[key] = (expenses[key] || 0) + t.amount;
      }
    });

    const resolveAccount = (key: string) => {
      if (key.startsWith('cc_')) {
        const cc = creditCards.find(c => c.id === key.replace('cc_', ''));
        return { 
          name: cc?.description || 'Cartão', 
          color: '#8b5cf6',
          isCreditCard: true,
          brand: cc?.brand || 'other'
        };
      } else if (key.startsWith('acc_')) {
        const acc = accounts.find(a => a.id === key.replace('acc_', ''));
        return { 
          name: acc?.name || 'Conta', 
          color: acc?.color || '#3b82f6',
          isCreditCard: false,
          accountObj: acc 
        };
      }
      return { name: 'Desconhecido', color: '#9ca3af', isCreditCard: false };
    };

    return {
      incomes: Object.entries(incomes).map(([key, amount]) => ({ ...resolveAccount(key), amount })).sort((a, b) => b.amount - a.amount),
      expenses: Object.entries(expenses).map(([key, amount]) => ({ ...resolveAccount(key), amount })).sort((a, b) => b.amount - a.amount)
    };
  }, [monthlyTransactions, accounts, creditCards]);


  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const handlePreviousMonth = () => {
    const prev = new Date(currentDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentDate(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const renderIncomeList = () => {
    const list = activeTab === 'categoria' ? categoryBalances.incomes : accountBalances.incomes;
    return (
      <div className="space-y-4">
        {list.map((item: any, idx) => (
          <div key={idx} className="flex items-center gap-3">
            {activeTab === 'categoria' ? (
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getCategoryColor(item.name)}`}>
                {getCategoryIcon(item.name)}
              </div>
            ) : (
              item.isCreditCard ? (
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 shrink-0 overflow-hidden">
                  <div className="scale-125 flex items-center justify-center w-full h-full">
                    {getBrandIcon(item.brand || 'other')}
                  </div>
                </div>
              ) : (
                <div className="w-10 h-10 shrink-0">
                  <AccountAvatar account={item.accountObj || { name: item.name, color: item.color }} size={40} />
                </div>
              )
            )}
            <div>
              <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm">{item.name}</p>
              <div className="text-green-500 text-sm font-semibold mt-0.5">
                {formatCurrency(item.amount)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderExpenseList = () => {
    const list = activeTab === 'categoria' ? categoryBalances.expenses : accountBalances.expenses;
    return (
      <div className="space-y-4">
        {list.map((item: any, idx) => (
          <div key={idx} className="flex items-center gap-3">
            {activeTab === 'categoria' ? (
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getCategoryColor(item.name)}`}>
                {getCategoryIcon(item.name)}
              </div>
            ) : (
              item.isCreditCard ? (
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 shrink-0 overflow-hidden">
                  <div className="scale-125 flex items-center justify-center w-full h-full">
                    {getBrandIcon(item.brand || 'other')}
                  </div>
                </div>
              ) : (
                <div className="w-10 h-10 shrink-0">
                  <AccountAvatar account={item.accountObj || { name: item.name, color: item.color }} size={40} />
                </div>
              )
            )}
            <div>
              <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm">{item.name}</p>
              <div className="text-red-500 text-sm font-semibold mt-0.5">
                {formatCurrency(item.amount)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
      <div className="container mx-auto px-4 md:ml-64 md:max-w-3xl lg:max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 py-4 md:py-6">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
        </button>
        <h1 className="text-xl md:text-2xl font-medium text-text-primary dark:text-text-primary-dark flex-1">Balanço mensal</h1>
      </div>
      
      {/* Month Selector */}
      <div className="mb-6 max-w-sm mx-auto">
         <MonthSelector 
           currentDate={currentDate} 
           onPreviousMonth={handlePreviousMonth} 
           onNextMonth={handleNextMonth} 
           onSelectMonth={setCurrentDate} 
         />
      </div>

      <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-white/10 max-w-lg mx-auto md:max-w-none">
        {/* Tabs */}
        <div className="flex bg-gray-200 dark:bg-black/20 rounded-full p-1 mb-8">
          <button 
            className={`flex-1 py-2 text-sm font-medium rounded-full transition-colors ${activeTab === 'categoria' ? 'bg-white dark:bg-white/10 text-primary shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-text-primary dark:hover:text-text-primary-dark'}`}
            onClick={() => setActiveTab('categoria')}
          >
            Balanço por categoria
          </button>
          <button 
            className={`flex-1 py-2 text-sm font-medium rounded-full transition-colors ${activeTab === 'conta' ? 'bg-white dark:bg-white/10 text-primary shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-text-primary dark:hover:text-text-primary-dark'}`}
            onClick={() => setActiveTab('conta')}
          >
            Balanço por conta
          </button>
        </div>

        {/* Totals */}
        <div className="text-center mb-8">
          <p className="text-text-secondary dark:text-text-secondary-dark text-sm mb-1 font-medium">Balanço</p>
          <p className={`text-3xl font-bold ${balance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {formatCurrency(balance)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left bg-gray-50 dark:bg-black/20 p-4 rounded-2xl">
             <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                <div className="w-5 h-5 rounded-full bg-white dark:bg-white/10 flex items-center justify-center text-text-secondary dark:text-text-secondary-dark text-[10px] shadow-sm">$</div>
                <p className="text-text-secondary dark:text-text-secondary-dark text-sm font-medium">Receitas</p>
             </div>
             <p className="text-green-500 font-bold text-lg">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left bg-gray-50 dark:bg-black/20 p-4 rounded-2xl">
             <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                <div className="w-5 h-5 rounded-full bg-white dark:bg-white/10 flex items-center justify-center text-text-secondary dark:text-text-secondary-dark text-[10px] shadow-sm">$</div>
                <p className="text-text-secondary dark:text-text-secondary-dark text-sm font-medium">Despesas</p>
             </div>
             <p className="text-red-500 font-bold text-lg">{formatCurrency(totalExpense)}</p>
          </div>
        </div>
        
        <div className="h-px bg-gray-100 dark:bg-white/10 w-full mb-8"></div>

        {/* Lists */}
        <div className="grid grid-cols-2 gap-4 md:gap-8">
          <div>
            {renderIncomeList()}
          </div>
          <div>
            {renderExpenseList()}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default MonthlyBalance;
