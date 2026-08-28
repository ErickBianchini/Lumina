import React from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { useCreditCards } from '../context/CreditCardContext';
import { TransactionType } from '../types';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, format } from 'date-fns';

interface ExpenseChartProps {
  currentDate: Date;
}

const COLORS = [
  '#F87171', // Red-400 (Salmon)
  '#2DD4BF', // Teal-400 (Turquoise)
  '#60A5FA', // Blue-400
  '#FBBF24', // Amber-400
  '#A78BFA', // Violet-400
  '#F472B6', // Pink-400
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
      <div className="bg-white dark:bg-white/5 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
        <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-4">Despesas por categoria</h3>
        <div className="h-64 flex items-center justify-center text-text-secondary dark:text-text-secondary-dark text-sm">
          Sem dados para este mês
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-white/5 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
      <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-6">Despesas por categoria</h3>
      
      <div className="flex flex-col items-center">
        {/* Donut Chart SVG */}
        <div className="relative w-48 h-48">
          <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
            {data.map((item, index) => {
              const percent = item.value / total;
              const radius = 40;
              const circumference = 2 * Math.PI * radius;
              
              // Add a small gap between segments if there's more than one segment
              const gap = data.length > 1 ? 2 : 0; 
              // Ensure length doesn't go below 0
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
                  className="transition-all duration-1000 ease-out"
                />
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full mt-8 space-y-4">
          {data.map((item, index) => {
            const percent = ((item.value / total) * 100).toFixed(1);
            return (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                  />
                  <span className="text-text-secondary dark:text-text-secondary-dark font-medium capitalize">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-text-primary dark:text-text-primary-dark">
                    {percent}%
                  </span>
                  <span className="text-text-secondary dark:text-text-secondary-dark w-20 text-right">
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