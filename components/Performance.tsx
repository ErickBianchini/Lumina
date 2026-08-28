import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Award, AlertTriangle, Target, Activity } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useCreditCards } from '../context/CreditCardContext';
import { subMonths, format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TransactionType } from '../types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const Performance: React.FC = () => {
  const navigate = useNavigate();
  const { allTransactions, calculateMonthlyBalance } = useTransactions();
  const { creditCards } = useCreditCards();

  const today = new Date();
  const currentMonthDate = today;
  const previousMonthDate = subMonths(today, 1);

  const currentMonth = calculateMonthlyBalance(allTransactions, currentMonthDate);
  const previousMonth = calculateMonthlyBalance(allTransactions, previousMonthDate);

  // 1. Savings Rate
  const savingsRate = currentMonth.income > 0 
    ? ((currentMonth.income - currentMonth.expense) / currentMonth.income) * 100 
    : 0;

  // 2. Health Score (0-100)
  const healthScore = useMemo(() => {
    let score = 50; // Base score
    
    // Bonus for saving money
    if (savingsRate > 0) {
      score += Math.min(savingsRate, 30); // Up to 30 points for savings rate
    } else {
      score -= 20; // Penalty for spending more than earning
    }

    // Bonus for having income
    if (currentMonth.income > 0) score += 10;

    // Compare with last month (if spent less, bonus)
    if (previousMonth.expense > 0 && currentMonth.expense < previousMonth.expense) {
      score += 10;
    }

    return Math.min(Math.max(Math.round(score), 0), 100);
  }, [savingsRate, currentMonth, previousMonth]);

  const getScoreStatus = (score: number) => {
    if (score >= 80) return { text: 'Excelente', color: 'text-green-500', bg: 'bg-green-500/10' };
    if (score >= 50) return { text: 'Bom', color: 'text-blue-500', bg: 'bg-blue-500/10' };
    return { text: 'Atenção', color: 'text-red-500', bg: 'bg-red-500/10' };
  };

  const scoreStatus = getScoreStatus(healthScore);

  // 3. Evolution Chart Data (Last 6 months)
  const evolutionData = useMemo(() => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(today, i);
      const balance = calculateMonthlyBalance(allTransactions, date);
      data.push({
        name: format(date, 'MMM', { locale: ptBR }).toUpperCase(),
        Receitas: balance.income,
        Despesas: balance.expense,
      });
    }
    return data;
  }, [allTransactions, today, calculateMonthlyBalance]);

  // 4. Top Expenses (Current Month)
  const topExpenses = useMemo(() => {
    const start = startOfMonth(currentMonthDate);
    const end = endOfMonth(currentMonthDate);
    const currentMonthStr = format(currentMonthDate, 'yyyy-MM');
    
    const currentMonthExpenses = allTransactions.filter(t => {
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

    const grouped = currentMonthExpenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
  }, [allTransactions, currentMonthDate]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 flex flex-col font-sans animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
        <button onClick={() => navigate('/menu')} className="p-2 -ml-2 mr-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Meu Desempenho</h1>
      </div>

      <div className="container mx-auto px-4 md:max-w-3xl lg:max-w-5xl space-y-6">
        
        {/* Health Score Card */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
          <h2 className="text-text-secondary dark:text-text-secondary-dark font-medium mb-4">Saúde Financeira</h2>
          
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="45"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="50" cy="50" r="45"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - healthScore / 100)}`}
                className={`${scoreStatus.color} transition-all duration-1000 ease-out`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-bold text-text-primary dark:text-text-primary-dark">{healthScore}</span>
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark">/ 100</span>
            </div>
          </div>
          
          <div className={`px-4 py-1.5 rounded-full text-sm font-medium ${scoreStatus.bg} ${scoreStatus.color}`}>
            {scoreStatus.text}
          </div>
          <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-3 max-w-xs">
            {healthScore >= 80 ? 'Você está no controle! Seus hábitos financeiros são excelentes.' : 
             healthScore >= 50 ? 'Você está no caminho certo, mas ainda pode melhorar seus hábitos de poupança.' : 
             'Cuidado! Suas despesas estão altas em relação à sua renda.'}
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-white/5 rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm font-medium text-text-secondary dark:text-text-secondary-dark">Taxa de Poupança</span>
            </div>
            <div className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
              {savingsRate.toFixed(1)}%
            </div>
            <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
              da renda guardada
            </p>
          </div>

          <div className="bg-white dark:bg-white/5 rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-2 rounded-xl ${currentMonth.expense <= previousMonth.expense ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                {currentMonth.expense <= previousMonth.expense 
                  ? <TrendingDown className="w-5 h-5 text-green-500" /> 
                  : <TrendingUp className="w-5 h-5 text-red-500" />}
              </div>
              <span className="text-sm font-medium text-text-secondary dark:text-text-secondary-dark">Gastos vs Mês Ant.</span>
            </div>
            <div className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
              {previousMonth.expense > 0 
                ? `${Math.abs(((currentMonth.expense - previousMonth.expense) / previousMonth.expense) * 100).toFixed(1)}%` 
                : '0%'}
            </div>
            <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
              {currentMonth.expense <= previousMonth.expense ? 'economia este mês' : 'aumento este mês'}
            </p>
          </div>
        </div>

        {/* Top Expenses */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Maiores Vilões</h2>
          </div>
          
          {topExpenses.length > 0 ? (
            <div className="space-y-4">
              {topExpenses.map((expense, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 font-bold text-sm">
                      {index + 1}
                    </div>
                    <span className="font-medium text-text-primary dark:text-text-primary-dark">{expense.category}</span>
                  </div>
                  <span className="font-semibold text-text-primary dark:text-text-primary-dark">{formatCurrency(expense.amount)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary dark:text-text-secondary-dark text-center py-4">Nenhuma despesa registrada este mês.</p>
          )}
        </div>

        {/* Evolution Chart */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Evolução (6 meses)</h2>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evolutionData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888833" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#888888', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#888888', fontSize: 12 }}
                  tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#88888811' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Performance;
