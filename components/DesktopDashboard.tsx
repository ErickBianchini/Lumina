import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, Wallet, Eye, EyeOff, 
  ArrowUpRight, ArrowDownRight, Plus, Search, Filter,
  CreditCard, ChevronRight, Sparkles, Building2, Target,
  Calendar, FileText, Edit2, Trash2, X, Clock, CheckCircle2,
  PieChart as PieChartIcon, MessageSquare
} from 'lucide-react';
import { 
  startOfMonth, endOfMonth, parseISO, isWithinInterval, 
  format, isToday, isYesterday 
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { useCreditCards } from '../context/CreditCardContext';
import { useGoals } from '../context/GoalContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Transaction, TransactionType } from '../types';
import MonthSelector from './activity/MonthSelector';
import ConfirmDialog from './ConfirmDialog';
import { AccountAvatar } from './transaction/BankIcons';
import { getBrandIcon } from './credit-card/BrandIcons';
import { 
  getCategoryIcon, getCategoryColor, AVAILABLE_TAGS,
  getCurrentInvoiceMonth, getInvoiceTotal, getUsedLimit 
} from '../utils/transactionUtils';

interface DesktopDashboardProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectMonth: (date: Date) => void;
}

const CHART_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#14B8A6', // Teal
  '#6366F1', // Indigo
];

const DesktopDashboard: React.FC<DesktopDashboardProps> = ({
  currentDate,
  onPreviousMonth,
  onNextMonth,
  onSelectMonth
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { accounts, updateAccountBalance } = useAccounts();
  const { creditCards, updateCreditCardValue } = useCreditCards();
  const { goals } = useGoals();
  const { profileImage } = useSettings();

  const {
    allTransactions,
    calculateMonthlyBalance,
    getHistoricalBalance,
    startEditTransaction,
    handleDeleteTransaction,
    setTransactionType,
    setIsAddMenuOpen
  } = useTransactions();

  // Local state
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'income' | 'expense' | 'credit'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [deleteTransactionId, setDeleteTransactionId] = useState<string | null>(null);

  // Month calculations
  const { income, expense } = calculateMonthlyBalance(allTransactions, currentDate);
  const netBalance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  // Filter accounts that should be visible on home screen
  const visibleAccounts = accounts.filter(account => account.isVisible !== false);
  const totalBalance = visibleAccounts.reduce((acc, account) => {
    return acc + getHistoricalBalance(account.balance, currentDate, account.id);
  }, 0);

  // Filter transactions for the current active month
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const currentMonthStr = format(currentDate, 'yyyy-MM');

  const monthTransactions = useMemo(() => {
    return allTransactions
      .filter(t => {
        if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
          return t.invoiceMonth === currentMonthStr;
        }
        const tDate = parseISO(t.date);
        return isWithinInterval(tDate, { start, end });
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allTransactions, currentDate, currentMonthStr]);

  // Filtered transactions for recent activity widget
  const filteredRecentTransactions = useMemo(() => {
    return monthTransactions.filter(t => {
      // Type filter
      if (transactionFilter === 'income' && t.type !== TransactionType.INCOME) return false;
      if (transactionFilter === 'expense' && t.type !== TransactionType.EXPENSE) return false;
      if (transactionFilter === 'credit' && t.type !== TransactionType.CREDIT_CARD_EXPENSE) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesDesc = t.description.toLowerCase().includes(query);
        const matchesCategory = t.category.toLowerCase().includes(query);
        const matchesTag = t.tag?.toLowerCase().includes(query);
        if (!matchesDesc && !matchesCategory && !matchesTag) return false;
      }
      return true;
    });
  }, [monthTransactions, transactionFilter, searchQuery]);

  // Category breakdown for Expense Chart
  const { categoryData, totalExpenses } = useMemo(() => {
    const monthlyExpenses = allTransactions.filter(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        if (t.invoiceMonth === currentMonthStr) {
          const card = creditCards.find(c => c.id === t.creditCardId);
          return card?.paidInvoices?.[t.invoiceMonth] !== undefined;
        }
        return false;
      }
      if (t.type === TransactionType.EXPENSE && t.isPaid !== false) {
        const tDate = parseISO(t.date);
        return isWithinInterval(tDate, { start, end });
      }
      return false;
    });

    const categoryTotals: Record<string, number> = {};
    monthlyExpenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const data = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const total = data.reduce((acc, item) => acc + item.value, 0);
    return { categoryData: data, totalExpenses: total };
  }, [allTransactions, creditCards, currentMonthStr, currentDate]);

  // Format date helper
  const formatDateHeader = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    return format(date, "dd 'de' MMM", { locale: ptBR });
  };

  const getAccount = (id?: string) => accounts.find(a => a.id === id);
  const getCreditCard = (id?: string) => creditCards.find(c => c.id === id);

  const confirmDelete = () => {
    if (deleteTransactionId) {
      const transaction = allTransactions.find(t => t.id === deleteTransactionId);
      if (transaction) {
        if (transaction.type === TransactionType.CREDIT_CARD_EXPENSE && transaction.creditCardId) {
          updateCreditCardValue(transaction.creditCardId, -transaction.amount);
        } else if (transaction.accountId) {
          const adjustment = transaction.type === TransactionType.INCOME 
            ? -transaction.amount 
            : transaction.amount;
          updateAccountBalance(transaction.accountId, adjustment);
        }
      }
      handleDeleteTransaction(deleteTransactionId);
      setDeleteTransactionId(null);
      setSelectedTransaction(null);
    }
  };

  // Cumulative donut calculation
  let cumulativePercent = 0;

  return (
    <div className="w-full max-w-7xl xl:max-w-[1540px] mx-auto px-6 lg:px-8 py-6 space-y-7 animate-in fade-in duration-200">
      
      {/* 1. TOP HEADER & TOOLBAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-gray-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden shrink-0 shadow-sm border border-primary/20">
            {profileImage || user?.photoURL ? (
              <img src={profileImage || user?.photoURL || ''} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary text-xl font-bold">{user?.displayName?.charAt(0) || 'E'}</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark tracking-tight">
                {t('Olá,')} {user?.displayName?.split(' ')[0] || 'Erick'}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                Painel Geral
              </span>
            </div>
            <p className="text-sm text-text-secondary dark:text-text-secondary-dark capitalize">
              {format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
          </div>
        </div>

        {/* Toolbar: Month Navigation & Quick Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200/80 dark:border-zinc-800 shadow-sm px-2 py-1">
            <MonthSelector 
              currentDate={currentDate} 
              onPreviousMonth={onPreviousMonth} 
              onNextMonth={onNextMonth} 
              onSelectMonth={onSelectMonth} 
            />
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setTransactionType(TransactionType.EXPENSE)}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-semibold text-sm rounded-xl transition-all shadow-sm active:scale-95 border border-red-200/60 dark:border-red-900/40"
              title="Nova Despesa"
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>Despesa</span>
            </button>

            <button 
              onClick={() => setTransactionType(TransactionType.INCOME)}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-green-50 hover:bg-green-100 dark:bg-green-950/40 dark:hover:bg-green-900/40 text-green-600 dark:text-green-400 font-semibold text-sm rounded-xl transition-all shadow-sm active:scale-95 border border-green-200/60 dark:border-green-900/40"
              title="Nova Receita"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Receita</span>
            </button>

            <button 
              onClick={() => setIsAddMenuOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOP METRICS / BALANCE CARDS GRID (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Saldo Consolidado */}
        <div className="bg-white dark:bg-zinc-900/90 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
              Saldo Geral
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1"
                title={isBalanceVisible ? 'Ocultar saldo' : 'Mostrar saldo'}
              >
                {isBalanceVisible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Wallet size={16} />
              </div>
            </div>
          </div>
          <p className="text-2xl xl:text-3xl font-extrabold text-text-primary dark:text-text-primary-dark tracking-tight">
            {isBalanceVisible 
              ? totalBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
              : 'R$ ••••••••'}
          </p>
          <div className="flex items-center justify-between mt-3 text-xs text-text-secondary dark:text-text-secondary-dark pt-2 border-t border-gray-50 dark:border-zinc-800/60">
            <span>{visibleAccounts.length} contas bancárias</span>
            <button 
              onClick={() => navigate('/accounts')} 
              className="text-primary hover:underline font-medium"
            >
              Ver contas
            </button>
          </div>
        </div>

        {/* Card 2: Receitas do Mês */}
        <div className="bg-white dark:bg-zinc-900/90 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">
              Receitas do Mês
            </span>
            <div className="w-8 h-8 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="text-2xl xl:text-3xl font-extrabold text-text-primary dark:text-text-primary-dark tracking-tight">
            {income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <div className="flex items-center justify-between mt-3 text-xs text-text-secondary dark:text-text-secondary-dark pt-2 border-t border-gray-50 dark:border-zinc-800/60">
            <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
              <ArrowUpRight size={13} /> Entradas registradas
            </span>
            <span>{monthTransactions.filter(t => t.type === TransactionType.INCOME).length} transações</span>
          </div>
        </div>

        {/* Card 3: Despesas do Mês */}
        <div className="bg-white dark:bg-zinc-900/90 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Despesas do Mês
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
              <TrendingDown size={16} />
            </div>
          </div>
          <p className="text-2xl xl:text-3xl font-extrabold text-text-primary dark:text-text-primary-dark tracking-tight">
            {expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <div className="flex items-center justify-between mt-3 text-xs text-text-secondary dark:text-text-secondary-dark pt-2 border-t border-gray-50 dark:border-zinc-800/60">
            <span className="text-red-600 dark:text-red-400 font-medium flex items-center gap-1">
              <ArrowDownRight size={13} /> Saídas acumuladas
            </span>
            <span>{monthTransactions.filter(t => t.type !== TransactionType.INCOME).length} saídas</span>
          </div>
        </div>

        {/* Card 4: Economia Líquida */}
        <div className="bg-white dark:bg-zinc-900/90 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">
              Balanço do Mês
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              netBalance >= 0 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
            }`}>
              {netBalance >= 0 ? `+${savingsRate}%` : `${savingsRate}%`}
            </span>
          </div>
          <p className={`text-2xl xl:text-3xl font-extrabold tracking-tight ${
            netBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {netBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <div className="mt-3 pt-2 border-t border-gray-50 dark:border-zinc-800/60">
            <div className="w-full bg-gray-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${netBalance >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                style={{ width: `${Math.min(100, Math.max(0, savingsRate))}%` }}
              />
            </div>
            <p className="text-[11px] text-text-secondary dark:text-text-secondary-dark mt-1 flex justify-between">
              <span>{netBalance >= 0 ? 'Taxa de economia' : 'Déficit no período'}</span>
              <span>{income > 0 ? `${savingsRate}% poupado` : 'Sem receitas'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 3. MAIN GRID SYSTEM: SIDE-BY-SIDE WIDGETS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        
        {/* ================= LEFT / PRIMARY COLUMN (7 COLS) ================= */}
        <div className="lg:col-span-7 space-y-7">
          
          {/* WIDGET 1: EXPENSE CHART & BREAKDOWN SIDE-BY-SIDE */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-100 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <PieChartIcon size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
                    Despesas por Categoria
                  </h2>
                  <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                    Distribuição dos gastos de {format(currentDate, "MMMM 'de' yyyy", { locale: ptBR })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-text-secondary dark:text-text-secondary-dark">
                  Total: {totalExpenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
                <button 
                  onClick={() => navigate('/charts')}
                  className="text-xs font-medium text-primary hover:underline flex items-center gap-0.5"
                >
                  Detalhes <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {totalExpenses === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 flex items-center justify-center text-gray-400 mb-3">
                  <PieChartIcon size={24} />
                </div>
                <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm">
                  Sem despesas pagas registradas
                </p>
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1 max-w-xs mb-4">
                  Registre suas compras e contas do mês para ver o gráfico de distribuição por categoria.
                </p>
                <button
                  onClick={() => setTransactionType(TransactionType.EXPENSE)}
                  className="px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-xs font-semibold transition-colors"
                >
                  + Adicionar Despesa
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Donut Chart SVG */}
                <div className="md:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative w-44 h-44 xl:w-48 xl:h-48">
                    <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                      {categoryData.map((item, index) => {
                        const percent = item.value / totalExpenses;
                        const radius = 38;
                        const circumference = 2 * Math.PI * radius;
                        const gap = categoryData.length > 1 ? 2 : 0;
                        const strokeLength = Math.max(0, (percent * circumference) - gap);
                        const strokeDasharray = `${strokeLength} ${circumference}`;
                        const strokeDashoffset = -cumulativePercent * circumference;

                        cumulativePercent += percent;

                        return (
                          <circle
                            key={item.name}
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={CHART_COLORS[index % CHART_COLORS.length]}
                            strokeWidth="15"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-500 hover:opacity-80"
                          />
                        );
                      })}
                    </svg>

                    {/* Donut Center Info */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary dark:text-text-secondary-dark">
                        Total
                      </span>
                      <span className="text-base font-extrabold text-text-primary dark:text-text-primary-dark leading-tight">
                        {totalExpenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-[10px] text-text-secondary dark:text-text-secondary-dark">
                        {categoryData.length} categorias
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ranked Category Breakdown List */}
                <div className="md:col-span-7 space-y-3 max-h-56 overflow-y-auto pr-1">
                  {categoryData.map((item, index) => {
                    const percent = Math.round((item.value / totalExpenses) * 100);
                    const color = CHART_COLORS[index % CHART_COLORS.length];
                    return (
                      <div key={item.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span 
                              className="w-2.5 h-2.5 rounded-full shrink-0" 
                              style={{ backgroundColor: color }} 
                            />
                            <span className="font-semibold text-text-primary dark:text-text-primary-dark truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-bold text-text-primary dark:text-text-primary-dark">
                              {item.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                            <span className="text-text-secondary dark:text-text-secondary-dark w-9 text-right text-[11px]">
                              {percent}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500" 
                            style={{ width: `${percent}%`, backgroundColor: color }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* WIDGET 2: RECENT TRANSACTIONS SIDE-BY-SIDE WITH CHART */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-100 dark:border-zinc-800/80 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Calendar size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
                    Transações do Mês
                  </h2>
                  <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                    {filteredRecentTransactions.length} lançamentos encontrados
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/activity')}
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                >
                  Ver todas <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Filter Tabs & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl w-full sm:w-auto">
                {(['all', 'income', 'expense', 'credit'] as const).map(tab => {
                  const labels = {
                    all: 'Todas',
                    income: 'Receitas',
                    expense: 'Despesas',
                    credit: 'Cartão'
                  };
                  const active = transactionFilter === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setTransactionFilter(tab)}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        active 
                          ? 'bg-white dark:bg-zinc-900 text-text-primary dark:text-text-primary-dark shadow-xs' 
                          : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary'
                      }`}
                    >
                      {labels[tab]}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Buscar transação..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-zinc-800/60 border border-gray-200 dark:border-zinc-700 text-text-primary dark:text-text-primary-dark focus:outline-hidden focus:border-primary"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Transactions List */}
            {filteredRecentTransactions.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 flex items-center justify-center text-gray-400 mb-2">
                  <Clock size={20} />
                </div>
                <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
                  Nenhuma transação encontrada
                </p>
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                  Não há lançamentos cadastrados com os filtros atuais.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredRecentTransactions.slice(0, 10).map(item => {
                  const isExpense = item.type === TransactionType.EXPENSE || item.type === TransactionType.CREDIT_CARD_EXPENSE;
                  const isIncome = item.type === TransactionType.INCOME;
                  const account = getAccount(item.accountId);
                  const creditCard = getCreditCard(item.creditCardId);
                  const tagData = AVAILABLE_TAGS.find(t => t.name === item.tag);

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedTransaction(item)}
                      className="group relative flex items-center justify-between p-3.5 rounded-2xl bg-gray-50/70 hover:bg-gray-100/80 dark:bg-zinc-800/40 dark:hover:bg-zinc-800/70 border border-gray-100/80 dark:border-zinc-800/60 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Category Icon */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getCategoryColor(item.category)}`}>
                          {getCategoryIcon(item.category)}
                        </div>

                        {/* Title & Metadata */}
                        <div className="min-w-0">
                          <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm truncate">
                            {item.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5 flex-wrap">
                            <span className="font-medium">{item.category}</span>
                            <span className="opacity-40">•</span>
                            <span>{formatDateHeader(item.date)}</span>

                            {account && !creditCard && (
                              <>
                                <span className="opacity-40">•</span>
                                <span className="font-medium text-primary">
                                  {account.name}
                                </span>
                              </>
                            )}

                            {creditCard && (
                              <>
                                <span className="opacity-40">•</span>
                                <span className="font-medium text-purple-600 dark:text-purple-400">
                                  {creditCard.description}
                                </span>
                              </>
                            )}

                            {tagData && (
                              <span className={`px-1.5 py-0.2 rounded-md text-[10px] text-white ${tagData.color}`}>
                                {tagData.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Amount & Actions */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className={`font-bold text-sm ${
                            isIncome ? 'text-green-600 dark:text-green-400' :
                            isExpense ? 'text-red-600 dark:text-red-400' :
                            'text-blue-600 dark:text-blue-400'
                          }`}>
                            {isExpense ? '-' : '+'}
                            {item.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </p>
                          <p className="text-[10px] text-text-secondary dark:text-text-secondary-dark">
                            {item.isPaid === false ? 'Pendente' : 'Confirmada'}
                          </p>
                        </div>

                        {/* Hover Quick Action Buttons */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-zinc-900 p-1 rounded-xl shadow-xs border border-gray-200 dark:border-zinc-700">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditTransaction(item);
                            }}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg text-blue-500"
                            title="Editar"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTransactionId(item.id);
                            }}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg text-red-500"
                            title="Excluir"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredRecentTransactions.length > 10 && (
                  <button
                    onClick={() => navigate('/activity')}
                    className="w-full py-2 text-center text-xs font-semibold text-primary hover:bg-primary/5 rounded-xl transition-colors"
                  >
                    Ver mais {filteredRecentTransactions.length - 10} transações neste mês
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT / SECONDARY COLUMN (5 COLS) ================= */}
        <div className="lg:col-span-5 space-y-7">
          
          {/* WIDGET 3: MINHAS CONTAS BANCÁRIAS */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-100 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Building2 size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
                    Minhas Contas
                  </h2>
                  <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                    {visibleAccounts.length} ativas no total
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate('/accounts')}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
              >
                Gerenciar <ChevronRight size={14} />
              </button>
            </div>

            <div className="space-y-3">
              {visibleAccounts.map(account => {
                const balance = getHistoricalBalance(account.balance, currentDate, account.id);
                const percentOfTotal = totalBalance > 0 ? Math.max(0, Math.round((balance / totalBalance) * 100)) : 0;

                return (
                  <div
                    key={account.id}
                    onClick={() => navigate(`/accounts/${account.id}`)}
                    className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/70 hover:bg-gray-100/70 dark:bg-zinc-800/40 dark:hover:bg-zinc-800/70 border border-gray-100/70 dark:border-zinc-800/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-xs">
                        <AccountAvatar account={account} size={40} shape="circulo" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm group-hover:text-primary transition-colors truncate">
                          {account.name}
                        </p>
                        <p className="text-[11px] text-text-secondary dark:text-text-secondary-dark">
                          {percentOfTotal}% do patrimônio
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-sm text-text-primary dark:text-text-primary-dark">
                        {isBalanceVisible 
                          ? balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                          : 'R$ ••••••'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* WIDGET 4: CARTÕES DE CRÉDITO */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-100 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <CreditCard size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
                    Cartões de Crédito
                  </h2>
                  <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                    Faturas e limite disponível
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate('/cards')}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
              >
                Ver todos <ChevronRight size={14} />
              </button>
            </div>

            {creditCards.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark mb-2">
                  Nenhum cartão cadastrado.
                </p>
                <button
                  onClick={() => navigate('/cards')}
                  className="px-3 py-1.5 bg-primary/10 text-primary font-semibold text-xs rounded-xl"
                >
                  + Cadastrar Cartão
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {creditCards.map(card => {
                  const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
                  const currentInvoiceMonth = getCurrentInvoiceMonth(card.closingDay);
                  const invoiceTotal = getInvoiceTotal(allTransactions, card.id, currentInvoiceMonth);
                  const usedLimitValue = getUsedLimit(allTransactions, card.id, card.paidInvoices);
                  const percentUsed = Math.min(100, Math.round((usedLimitValue / limitValue) * 100)) || 0;
                  const remainingLimit = Math.max(0, limitValue - usedLimitValue);

                  return (
                    <div
                      key={card.id}
                      onClick={() => navigate('/cards')}
                      className="p-4 rounded-2xl bg-gradient-to-r from-gray-900 to-zinc-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getBrandIcon(card.brand || 'other')}
                          <span className="font-semibold text-sm tracking-tight text-white/95">
                            {card.description}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-white/60">
                          Fecha dia {card.closingDay}
                        </span>
                      </div>

                      <div className="flex items-end justify-between mb-2">
                        <div>
                          <p className="text-[10px] text-white/60 uppercase tracking-wider font-medium">
                            Fatura Atual
                          </p>
                          <p className="text-lg font-bold text-white">
                            {invoiceTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-white/60">Disponível</p>
                          <p className="text-xs font-semibold text-white/90">
                            {remainingLimit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </p>
                        </div>
                      </div>

                      {/* Usage progress bar */}
                      <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            percentUsed > 80 ? 'bg-red-400' : percentUsed > 50 ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${percentUsed}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* WIDGET 5: METAS FINANCEIRAS */}
          {goals && goals.length > 0 && (
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-gray-100 dark:border-zinc-800/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Target size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
                      Metas Financeiras
                    </h2>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                      Progresso dos seus objetivos
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/goals')}
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
                >
                  Ver metas <ChevronRight size={14} />
                </button>
              </div>

              <div className="space-y-3">
                {goals.slice(0, 3).map(goal => {
                  const progress = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100)) || 0;
                  return (
                    <div 
                      key={goal.id}
                      onClick={() => navigate(`/goals/${goal.id}`)}
                      className="p-3.5 rounded-2xl bg-gray-50/70 hover:bg-gray-100/70 dark:bg-zinc-800/40 dark:hover:bg-zinc-800/70 border border-gray-100/70 dark:border-zinc-800/50 cursor-pointer transition-all"
                    >
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="font-semibold text-text-primary dark:text-text-primary-dark truncate">
                          {goal.title}
                        </span>
                        <span className="font-bold text-primary">
                          {progress}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-zinc-700 h-2 rounded-full overflow-hidden mb-2">
                        <div 
                          className="bg-primary h-full rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-text-secondary dark:text-text-secondary-dark">
                        <span>{goal.currentValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        <span>Meta: {goal.targetValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* WIDGET 6: ASSISTENTE LUMINIA AI BANNER */}
          <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-3xl p-5 relative overflow-hidden">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0 shadow-md shadow-primary/30">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-text-primary dark:text-text-primary-dark text-sm">
                  Dúvidas sobre o orçamento?
                </h3>
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                  Pergunte à LuminIA sobre suas maiores categorias de custo e estratégias de economia.
                </p>
                <button
                  onClick={() => navigate('/chat')}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
                >
                  <MessageSquare size={13} /> Conversar com LuminIA
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* TRANSACTION DETAILS MODAL */}
      {selectedTransaction && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedTransaction(null)}
        >
          <div 
            className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-zinc-800 p-6 animate-in zoom-in-95 duration-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedTransaction(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-400 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 ${getCategoryColor(selectedTransaction.category)}`}>
                {getCategoryIcon(selectedTransaction.category)}
              </div>
              
              <h2 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                {selectedTransaction.description}
              </h2>
              <p className={`text-3xl font-extrabold mt-1 ${
                selectedTransaction.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {selectedTransaction.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>

            <div className="mt-6 space-y-3 bg-gray-50 dark:bg-zinc-800/40 p-4 rounded-2xl text-sm">
              <div className="flex justify-between py-1 border-b border-gray-100 dark:border-zinc-800">
                <span className="text-text-secondary dark:text-text-secondary-dark">Data</span>
                <span className="font-semibold text-text-primary dark:text-text-primary-dark">
                  {format(parseISO(selectedTransaction.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100 dark:border-zinc-800">
                <span className="text-text-secondary dark:text-text-secondary-dark">Categoria</span>
                <span className="font-semibold text-text-primary dark:text-text-primary-dark">{selectedTransaction.category}</span>
              </div>
              {selectedTransaction.accountId && (
                <div className="flex justify-between py-1 border-b border-gray-100 dark:border-zinc-800">
                  <span className="text-text-secondary dark:text-text-secondary-dark">Conta</span>
                  <span className="font-semibold text-text-primary dark:text-text-primary-dark">
                    {getAccount(selectedTransaction.accountId)?.name || 'Conta'}
                  </span>
                </div>
              )}
              {selectedTransaction.creditCardId && (
                <div className="flex justify-between py-1 border-b border-gray-100 dark:border-zinc-800">
                  <span className="text-text-secondary dark:text-text-secondary-dark">Cartão de Crédito</span>
                  <span className="font-semibold text-text-primary dark:text-text-primary-dark">
                    {getCreditCard(selectedTransaction.creditCardId)?.description || 'Cartão'}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-1">
                <span className="text-text-secondary dark:text-text-secondary-dark">Situação</span>
                <span className={`font-semibold ${selectedTransaction.isPaid !== false ? 'text-green-600' : 'text-amber-600'}`}>
                  {selectedTransaction.isPaid !== false ? 'Efetivada' : 'Pendente'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  const tToEdit = selectedTransaction;
                  setSelectedTransaction(null);
                  startEditTransaction(tToEdit);
                }}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-primary hover:bg-primary-dark text-white flex items-center justify-center gap-2 transition-all shadow-md shadow-primary/20"
              >
                <Edit2 size={16} /> Editar
              </button>
              <button
                onClick={() => {
                  setDeleteTransactionId(selectedTransaction.id);
                }}
                className="py-3 px-4 rounded-xl font-bold bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center gap-2 transition-all border border-red-200/60 dark:border-red-900/40"
              >
                <Trash2 size={16} /> Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        open={!!deleteTransactionId}
        onOpenChange={(open) => !open && setDeleteTransactionId(null)}
        title="Excluir Transação"
        description="Tem certeza que deseja excluir esta transação? Essa ação atualizará o saldo da conta ou limite do cartão associado."
        onConfirm={confirmDelete}
        confirmText="Sim, excluir"
        cancelText="Cancelar"
      />

    </div>
  );
};

export default DesktopDashboard;
