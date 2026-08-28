import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  parseISO, isAfter, startOfDay, isToday
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  ChevronLeft, ChevronRight, ArrowLeft, Plus, 
  ArrowUpCircle, ArrowDownCircle, RefreshCw, Calendar as CalendarIcon
} from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { TransactionType, Transaction } from '../types';
import BottomNav from './BottomNav';
import TransactionForm from './TransactionForm';

const Calendar = () => {
  const navigate = useNavigate();
  const { allTransactions, setTransactionType, startEditTransaction } = useTransactions();
  const { accounts } = useAccounts();
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Touch handlers for swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      setCurrentMonth(addMonths(currentMonth, 1));
    }
    if (isRightSwipe) {
      setCurrentMonth(subMonths(currentMonth, 1));
    }
  };

  const currentTotalBalance = accounts.reduce((acc, account) => acc + account.balance, 0);

  // Get transactions for a specific date
  const getTransactionsForDate = (date: Date) => {
    return allTransactions.filter(t => isSameDay(parseISO(t.date), date));
  };

  // Calculate projected balance for a future date
  const getProjectedBalance = (date: Date) => {
    const today = startOfDay(new Date());
    const targetDate = startOfDay(date);
    
    if (!isAfter(targetDate, today)) {
      return null; // Only project for future dates
    }

    // Sum all transactions from tomorrow up to the target date
    const futureTransactions = allTransactions.filter(t => {
      const tDate = startOfDay(parseISO(t.date));
      return isAfter(tDate, today) && (!isAfter(tDate, targetDate));
    });

    const projectedChange = futureTransactions.reduce((acc, t) => {
      if (t.type === TransactionType.INCOME) return acc + t.amount;
      if (t.type === TransactionType.EXPENSE) return acc - t.amount;
      return acc;
    }, 0);

    return currentTotalBalance + projectedChange;
  };

  const selectedDayTransactions = getTransactionsForDate(selectedDate);
  const projectedBalance = getProjectedBalance(selectedDate);

  const dayTotalIncome = selectedDayTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((acc, t) => acc + t.amount, 0);
    
  const dayTotalExpense = selectedDayTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => acc + t.amount, 0);

  const currentMonthTransactions = allTransactions.filter(t => isSameMonth(parseISO(t.date), currentMonth));
  
  const monthTotalIncome = currentMonthTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((acc, t) => acc + t.amount, 0);
    
  const monthTotalExpense = currentMonthTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => acc + t.amount, 0);
    
  const monthBalance = monthTotalIncome - monthTotalExpense;

  const renderHeader = () => {
    const isCurrentMonthActual = isSameMonth(currentMonth, new Date());
    
    return (
      <div className="flex justify-between items-center py-4 px-6 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-primary dark:text-text-primary-dark">
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark capitalize leading-tight">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </h1>
            {!isCurrentMonthActual && (
              <button 
                onClick={() => {
                  setCurrentMonth(new Date());
                  setSelectedDate(new Date());
                }}
                className="text-xs text-primary font-medium text-left mt-0.5"
              >
                Voltar para hoje
              </button>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark">
            <ChevronLeft size={24} />
          </button>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark">
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentMonth, { weekStartsOn: 0 });

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center font-medium text-xs text-text-secondary dark:text-text-secondary-dark py-2 uppercase">
          {format(addDays(startDate, i), 'E', { locale: ptBR }).substring(0, 3)}
        </div>
      );
    }

    return <div className="grid grid-cols-7 mb-2 px-4">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        const isSelected = isSameDay(day, selectedDate);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isTodayDate = isToday(day);
        
        const dayTransactions = getTransactionsForDate(day);
        const hasIncome = dayTransactions.some(t => t.type === TransactionType.INCOME);
        const hasExpense = dayTransactions.some(t => t.type === TransactionType.EXPENSE);
        const hasTransfer = dayTransactions.some(t => t.type === TransactionType.TRANSFER);

        days.push(
          <div
            key={day.toString()}
            onClick={() => setSelectedDate(cloneDay)}
            className={`relative flex flex-col items-center justify-start py-2 h-14 cursor-pointer transition-colors
              ${!isCurrentMonth ? 'text-gray-300 dark:text-gray-600' : 'text-text-primary dark:text-text-primary-dark'}
              ${isSelected ? 'bg-primary/10 rounded-xl' : 'hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl'}
            `}
          >
            <span className={`text-sm font-medium ${isTodayDate ? 'bg-primary text-white w-7 h-7 flex items-center justify-center rounded-full' : ''}`}>
              {formattedDate}
            </span>
            
            {/* Indicators */}
            <div className="flex gap-1 mt-1 absolute bottom-2">
              {hasIncome && <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>}
              {hasExpense && <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>}
              {hasTransfer && <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7 gap-1 px-4" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div>{rows}</div>;
  };

  // if (transactionType) {
  //   return <TransactionForm 
  //     type={transactionType} 
  //     editTransaction={editingTransaction}
  //     initialDate={format(selectedDate, 'yyyy-MM-dd')}
  //   />;
  // }

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 flex flex-col font-sans">
      {renderHeader()}
      
      <div 
        className="bg-white dark:bg-gray-900 pb-4 shadow-sm mb-4"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEndHandler}
      >
        {renderDays()}
        {renderCells()}
        
        {/* Monthly Summary */}
        <div className="px-4 pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-text-secondary dark:text-text-secondary-dark">Balanço do Mês</span>
            <span className={`text-sm font-semibold ${monthBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              R$ {monthBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <ArrowUpCircle size={14} className="text-green-500" />
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark">R$ {monthTotalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ArrowDownCircle size={14} className="text-red-500" />
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark">R$ {monthTotalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Day Details */}
      <div className="flex-1 px-4">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark capitalize">
              {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
            </h2>
            {isToday(selectedDate) && (
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark">Hoje</p>
            )}
          </div>
          
          {projectedBalance !== null && (
            <div className="text-right">
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider">Saldo Projetado</p>
              <p className={`font-medium ${projectedBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                R$ {projectedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          )}
        </div>

        {/* Daily Summary Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white dark:bg-white/5 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-600">
              <ArrowUpCircle size={18} />
            </div>
            <div>
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Receitas</p>
              <p className="font-semibold text-green-600 dark:text-green-400">R$ {dayTotalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-white/5 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-600">
              <ArrowDownCircle size={18} />
            </div>
            <div>
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Despesas</p>
              <p className="font-semibold text-red-600 dark:text-red-400">R$ {dayTotalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-3 mb-6">
          {selectedDayTransactions.length > 0 ? (
            selectedDayTransactions.map(t => (
              <div 
                key={t.id} 
                onClick={() => {
                  startEditTransaction(t);
                }}
                className="bg-white dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center
                    ${t.type === TransactionType.INCOME ? 'bg-green-500/10 text-green-600' : 
                      t.type === TransactionType.EXPENSE ? 'bg-red-500/10 text-red-600' : 
                      'bg-blue-500/10 text-blue-600'}`}
                  >
                    {t.type === TransactionType.INCOME ? <ArrowUpCircle size={20} /> : 
                     t.type === TransactionType.EXPENSE ? <ArrowDownCircle size={20} /> : 
                     <RefreshCw size={20} />}
                  </div>
                  <div>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">{t.description}</p>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">{t.category}</p>
                  </div>
                </div>
                <p className={`font-semibold ${
                  t.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 
                  t.type === TransactionType.EXPENSE ? 'text-text-primary dark:text-text-primary-dark' : 
                  'text-blue-600 dark:text-blue-400'
                }`}>
                  {t.type === TransactionType.EXPENSE ? '-' : t.type === TransactionType.INCOME ? '+' : ''}
                  R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-text-secondary dark:text-text-secondary-dark">
              <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Nenhuma movimentação neste dia.</p>
            </div>
          )}
        </div>

        {/* Quick Add Button */}
        <button 
          onClick={() => {
            setTransactionType(TransactionType.EXPENSE);
          }}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-primary/10 text-primary font-semibold hover:bg-primary/20 transition-colors"
        >
          <Plus size={20} />
          Adicionar para {format(selectedDate, "dd/MM")}
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Calendar;
