import React from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { useCreditCards } from '../context/CreditCardContext';
import { TransactionType } from '../types';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, format } from 'date-fns';
import { PieChart as PieIcon, AlertCircle } from 'lucide-react';

interface ExpenseChartProps {
  currentDate: Date;
}

const COLORS = [
  '#F87171', // Red-400
  '#2DD4BF', // Teal-400
  '#60A5FA', // Blue-400
  '#FBBF24', // Amber-400
  '#A78BFA', // Violet-400
  '#F472B6', // Pink-400
  '#34D399', // Emerald-400
  '#FB923C', // Orange-400
];

const ExpenseChart: React.FC<ExpenseChartProps> = ({ currentDate }) => {
  const { allTransactions } = useTransactions();
  const { creditCards } = useCreditCards();

  // Filter transactions for the month
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const currentMonthStr = format(currentDate, 'yyyy-MM');
  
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

  // Group by Category
  const categoryTotals: Record<string, number> = {};
  monthlyExpenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const data = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const total = data.reduce((acc, item) => acc + item.value, 0);
  let cumulativePercent = 0;

  if (total === 0) {
    return (
      <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/80 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-text-primary dark:text-text-primary-dark flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-primary" />
            Despesas por categoria
          </h3>
        </div>
        <div className="h-56 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-gray-50/50 dark:bg-white/5 border border-dashed border-gray-200 dark:border-gray-800">
          <AlertCircle className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
          <p className="font-medium text-text-primary dark:text-text-primary-dark">Sem despesas registradas neste mês</p>
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">Adicione novas transações para visualizar o gráfico de categorias.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/80 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-text-primary dark:text-text-primary-dark flex items-center gap-2">
          <PieIcon className="w-5 h-5 text-primary" />
          Despesas por categoria
        </h3>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
          Total: {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>
      
      {/* Side-by-side layout on Desktop / Large viewports */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        {/* Donut Chart SVG */}
        <div className="relative w-44 h-44 mx-auto lg:mx-0 shrink-0 mb-6 lg:mb-0">
          <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
            {data.map((item, index) => {
              const percent = item.value / total;
              const radius = 40;
              const circumference = 2 * Math.PI * radius;
              
              const gap = data.length > 1 ? 2 : 0; 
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
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth="16"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] uppercase font-semibold text-text-secondary dark:text-text-secondary-dark tracking-wider">
              Categorias
            </span>
            <span className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
              {data.length}
            </span>
          </div>
        </div>

        {/* Legend Breakdown */}
        <div className="flex-1 w-full space-y-3">
          {data.map((item, index) => {
            const percent = ((item.value / total) * 100).toFixed(1);
            return (
              <div 
                key={item.name} 
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div 
                    className="w-3 h-3 rounded-full shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                  />
                  <span className="text-text-primary dark:text-text-primary-dark font-medium capitalize truncate">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-semibold text-text-secondary dark:text-text-secondary-dark text-xs w-12 text-right">
                    {percent}%
                  </span>
                  <span className="font-bold text-text-primary dark:text-text-primary-dark w-24 text-right">
                    {item.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ExpenseChart;