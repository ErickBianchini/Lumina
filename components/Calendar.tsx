import React, { useState } from 'react';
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
import { TransactionType } from '../types';
import BottomNav from './BottomNav';

const Calendar = () => {
  const navigate = useNavigate();
  const { allTransactions, setTransactionType, startEditTransaction } = useTransactions();
  const { accounts } = useAccounts();
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const currentTotalBalance = accounts.reduce((acc, account) => acc + account.balance, 0);

  const getTransactionsForDate = (date: Date) => {
    return allTransactions.filter(t => isSameDay(parseISO(t.date), date));
  };

  const getProjectedBalance = (date: Date) => {
    const today = startOfDay(new Date());
    const targetDate = startOfDay(date);
    
    if (!isAfter(targetDate, today)) {
      return null;
    }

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
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="md:hidden">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-text-primary dark:text-text-primary-dark capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </h1>
            {!isCurrentMonthActual && (
              <button 
                onClick={() => {
                  setCurrentMonth(new Date());
                  setSelectedDate(new Date());
                }}
                className="text-xs text-primary font-medium hover:underline"
              >
                Voltar para hoje
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} 
            className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-xl bg-gray-100 dark:bg-gray-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} 
            className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-xl bg-gray-100 dark:bg-gray-800 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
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
        <div key={i} className="text-center font-bold text-xs text-gray-400 py-2 uppercase">
          {format(addDays(startDate, i), 'E', { locale: ptBR }).substring(0, 3)}
        </div>
      );
    }

    return <div className="grid grid-cols-7 mb-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, 'd');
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
            className={`relative flex flex-col items-center justify-start py-2.5 h-16 cursor-pointer transition-all border border-transparent rounded-2xl
              ${!isCurrentMonth ? 'text-gray-300 dark:text-gray-600' : 'text-text-primary dark:text-text-primary-dark'}
              ${isSelected ? 'bg-primary/10 border-primary/30' : 'hover:bg-gray-100 dark:hover:bg-gray-800/60'}
            `}
          >
            <span className={`text-sm font-semibold ${isTodayDate ? 'bg-primary text-white w-7 h-7 flex items-center justify-center rounded-full' : ''}`}>
              {formattedDate}
            </span>
            
            <div className="flex gap-1 mt-1.5 absolute bottom-2">
              {hasIncome && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              {hasExpense && <div className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              {hasTransfer && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7 gap-1.5" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="space-y-1">{rows}</div>;
  };

  return (
    <div className="pb-16 font-sans">
      <div className="space-y-6">
        {renderHeader()}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Calendar View & Monthly Summary */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-xs border border-gray-100 dark:border-gray-800">
              {renderDays()}
              {renderCells()}
              
              <div className="px-2 pt-6 border-t border-gray-100 dark:border-gray-800 mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <span className="text-xs text-gray-400 font-medium">Balanço do Mês</span>
                  <p className={`text-base font-bold ${monthBalance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    R$ {monthBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-2">
                  <ArrowUpCircle size={20} className="text-emerald-500 shrink-0" />
                  <div>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold uppercase">Receitas</span>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      R$ {monthTotalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/30 flex items-center gap-2">
                  <ArrowDownCircle size={20} className="text-red-500 shrink-0" />
                  <div>
                    <span className="text-[11px] text-red-700 dark:text-red-300 font-semibold uppercase">Despesas</span>
                    <p className="text-sm font-bold text-red-600 dark:text-red-400">
                      R$ {monthTotalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Selected Day Transactions */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-xs border border-gray-100 dark:border-gray-800">
              <div className="flex justify-between items-end mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark capitalize">
                    {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
                  </h2>
                  {isToday(selectedDate) && (
                    <span className="text-xs font-bold text-primary">★ Hoje</span>
                  )}
                </div>
                
                {projectedBalance !== null && (
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Projeção</p>
                    <p className={`text-sm font-bold ${projectedBalance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      R$ {projectedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-2xl border border-emerald-100/50 dark:border-emerald-900/30">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">Receitas</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">R$ {dayTotalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="bg-red-50/50 dark:bg-red-950/20 p-3 rounded-2xl border border-red-100/50 dark:border-red-900/30">
                  <p className="text-[11px] text-red-700 dark:text-red-300 font-medium">Despesas</p>
                  <p className="font-bold text-red-600 dark:text-red-400 text-sm">R$ {dayTotalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6 max-h-[380px] overflow-y-auto pr-1">
                {selectedDayTransactions.length > 0 ? (
                  selectedDayTransactions.map(t => (
                    <div 
                      key={t.id} 
                      onClick={() => startEditTransaction(t)}
                      className="bg-gray-50 dark:bg-gray-800/40 p-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 flex justify-between items-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                          ${t.type === TransactionType.INCOME ? 'bg-emerald-500/10 text-emerald-600' : 
                          t.type === TransactionType.EXPENSE ? 'bg-red-500/10 text-red-600' : 
                          'bg-blue-500/10 text-blue-600'}`}
                        >
                          {t.type === TransactionType.INCOME ? <ArrowUpCircle size={18} /> : 
                          t.type === TransactionType.EXPENSE ? <ArrowDownCircle size={18} /> : 
                          <RefreshCw size={18} />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-text-primary dark:text-text-primary-dark truncate">{t.description}</p>
                          <p className="text-xs text-gray-400 truncate">{t.category}</p>
                        </div>
                      </div>
                      <p className={`font-bold text-sm shrink-0 pl-2 ${
                        t.type === TransactionType.INCOME ? 'text-emerald-500' : 
                        t.type === TransactionType.EXPENSE ? 'text-text-primary dark:text-text-primary-dark' : 
                        'text-blue-500'
                      }`}>
                        {t.type === TransactionType.EXPENSE ? '-' : t.type === TransactionType.INCOME ? '+' : ''}
                        R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-gray-400">
                    <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">Nenhuma movimentação neste dia.</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setTransactionType(TransactionType.EXPENSE)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white font-semibold shadow-xs transition-colors text-sm"
              >
                <Plus size={18} />
                <span>Adicionar em {format(selectedDate, "dd/MM")}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Calendar;
