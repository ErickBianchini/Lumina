import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAccounts } from '../context/AccountContext';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionType } from '../types';
import AccountSelector from './AccountSelector';
import { format, endOfMonth, isBefore, isAfter, isSameMonth, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

const AccountBalanceDetails = () => {
  const navigate = useNavigate();
  const { accountId } = useParams();
  const { accounts } = useAccounts();
  const { allTransactions } = useTransactions();
  
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const handlePrevYear = () => setSelectedYear(prev => prev - 1);
  const handleNextYear = () => setSelectedYear(prev => prev + 1);

  // Compute stats
  const monthlyData = useMemo(() => {
    // 1. Filter accounts and transactions
    const relevantAccounts = accountId ? accounts.filter(a => a.id === accountId) : accounts;

    const relevantTransactions = allTransactions.filter(t => {
      // If we are looking at a specific account, only include its transactions
      if (accountId) {
        return t.accountId === accountId || t.originAccountId === accountId || t.destinationAccountId === accountId;
      }
      return true;
    });

    // 2. Compute stats per account to handle "start date" correctly
    const accountStats = relevantAccounts.map(account => {
      const accTxs = allTransactions.filter(t => t.accountId === account.id || t.originAccountId === account.id || t.destinationAccountId === account.id);
      
      let startYearMonth;
      if (accTxs.length > 0) {
        const dates = accTxs.map(t => parseISO(t.date).getTime());
        const earliest = new Date(Math.min(...dates));
        startYearMonth = earliest.getFullYear() * 12 + earliest.getMonth();
      } else {
        const now = new Date();
        startYearMonth = now.getFullYear() * 12 + now.getMonth();
      }

      let allTimeDelta = 0;
      accTxs.forEach(t => {
        if (t.type === TransactionType.INCOME && t.accountId === account.id) allTimeDelta += t.amount;
        else if (t.type === TransactionType.EXPENSE && t.accountId === account.id) allTimeDelta -= t.amount;
        else if (t.type === TransactionType.TRANSFER) {
          if (t.destinationAccountId === account.id) allTimeDelta += t.amount;
          if (t.originAccountId === account.id) allTimeDelta -= t.amount;
        }
      });

      const initialBalance = account.balance - allTimeDelta;

      return { account, accTxs, startYearMonth, initialBalance };
    });

    // 3. Prepare data for the 12 months of the selected year
    const months = Array.from({ length: 12 }, (_, i) => {
      return { monthIndex: i, name: format(new Date(selectedYear, i, 1), 'MMM', { locale: ptBR }).toUpperCase() };
    });

    const result = months.map((m) => {
      let monthIncome = 0;
      let monthExpense = 0;

      const monthDate = new Date(selectedYear, m.monthIndex, 1);
      const currentYearMonth = selectedYear * 12 + m.monthIndex;

      // Calculate global month income/expense
      const transactionsInMonth = relevantTransactions.filter(t => isSameMonth(parseISO(t.date), monthDate));
      
      transactionsInMonth.forEach(t => {
        if (accountId) {
          if (t.type === TransactionType.INCOME && t.accountId === accountId) monthIncome += t.amount;
          else if (t.type === TransactionType.EXPENSE && t.accountId === accountId) monthExpense += t.amount;
          else if (t.type === TransactionType.TRANSFER) {
            if (t.destinationAccountId === accountId) monthIncome += t.amount;
            if (t.originAccountId === accountId) monthExpense += t.amount;
          }
        } else {
          if (t.type === TransactionType.INCOME) monthIncome += t.amount;
          else if (t.type === TransactionType.EXPENSE) monthExpense += t.amount;
        }
      });

      const monthBalance = monthIncome - monthExpense;

      // Calculate true saldoFinal applying the start date logic per account
      let saldoFinal = 0;
      accountStats.forEach(stats => {
        if (currentYearMonth >= stats.startYearMonth) {
          let cumulativeDelta = 0;
          const txsUpToMonth = stats.accTxs.filter(t => {
            const tDate = parseISO(t.date);
            const tYM = tDate.getFullYear() * 12 + tDate.getMonth();
            return tYM <= currentYearMonth;
          });
          
          txsUpToMonth.forEach(t => {
            if (t.type === TransactionType.INCOME && t.accountId === stats.account.id) cumulativeDelta += t.amount;
            else if (t.type === TransactionType.EXPENSE && t.accountId === stats.account.id) cumulativeDelta -= t.amount;
            else if (t.type === TransactionType.TRANSFER) {
              if (t.destinationAccountId === stats.account.id) cumulativeDelta += t.amount;
              if (t.originAccountId === stats.account.id) cumulativeDelta -= t.amount;
            }
          });
          
          saldoFinal += (stats.initialBalance + cumulativeDelta);
        }
      });

      return {
        id: m.monthIndex,
        label: format(monthDate, 'MMMM', { locale: ptBR }),
        shortLabel: m.name,
        entradas: monthIncome,
        saidas: monthExpense,
        balanco: monthBalance,
        saldoFinal: saldoFinal,
      };
    });

    return result;
  }, [accountId, accounts, allTransactions, selectedYear]);

  // Aggregate data for the chart by 2-month periods as requested/shown in the image (JAN-FEV, MAR-ABR, etc.)
  const chartData = useMemo(() => {
    const bimonthly = [];
    for (let i = 0; i < 12; i += 2) {
      const m1 = monthlyData[i];
      const m2 = monthlyData[i + 1];
      bimonthly.push({
        name: `${m1.shortLabel}-${m2.shortLabel}`,
        balance: m2.saldoFinal
      });
    }
    return bimonthly;
  }, [monthlyData]);

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Determine max saldoFinal to correctly size the progress bar
  const maxSaldoFinal = Math.max(...monthlyData.map(d => Math.abs(d.saldoFinal)), 1);

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans text-text-primary dark:text-text-primary-dark">
      <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-4 py-4">
          <button onClick={() => navigate(accountId ? `/accounts/${accountId}` : "/accounts")} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-medium">Saldo em contas</h1>
        </div>

        {/* Account Selector */}
        <div className="flex justify-center mb-6 mt-2">
          <AccountSelector currentAccountId={accountId || ""} />
        </div>

        {/* Chart */}
        <div className="bg-white dark:bg-[#1a1c23] rounded-3xl pt-8 pb-4 mb-8 shadow-sm border border-gray-100 dark:border-white/5 h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#14b8a6' }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Area 
                type="monotone" 
                dataKey="balance" 
                stroke="#14b8a6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorBalance)" 
              />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 'bold' }}
                dy={10}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Year Selector */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <button onClick={handlePrevYear} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400">
            <ChevronLeft size={24} />
          </button>
          <span className="text-xl font-bold">{selectedYear}</span>
          <button onClick={handleNextYear} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400">
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Monthly Data List */}
        <div className="space-y-8">
          {monthlyData.map((data, index) => {
            const isFuture = isAfter(new Date(selectedYear, data.id, 1), new Date());
            
            // For the progress bar: using absolute value ratio. Positive = Primary, Negative = Red
            const progressRatio = Math.abs(data.saldoFinal) / maxSaldoFinal;
            const barWidth = `${Math.max(progressRatio * 100, 2)}%`;
            const isNegative = data.saldoFinal < 0;

            return (
              <div key={data.id} className={`transition-opacity ${isFuture ? 'opacity-40' : 'opacity-100'}`}>
                <h3 className="text-lg font-medium capitalize mb-4">{data.label}</h3>
                
                <div className="flex items-center justify-between mb-4 px-2">
                  <div className="text-center">
                    <p className="text-green-500 font-bold">{formatCurrency(data.entradas)}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Entradas</p>
                  </div>
                  <span className="text-gray-300 dark:text-gray-600 font-bold">-</span>
                  <div className="text-center">
                    <p className="text-red-500 font-bold">{formatCurrency(data.saidas)}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Saídas</p>
                  </div>
                  <span className="text-gray-300 dark:text-gray-600 font-bold">=</span>
                  <div className="text-center">
                    <p className={`font-bold mb-1 ${data.balanco >= 0 ? 'text-primary' : 'text-red-500'}`}>
                      {formatCurrency(data.balanco)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Balanço</p>
                  </div>
                </div>

                {/* Final do Mês Bar */}
                <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-gray-100 dark:border-white/5 transition-colors hover:bg-gray-100 dark:hover:bg-white/10">
                  <span className="font-medium">Final do mês</span>
                  <span className={`font-bold ${isNegative ? 'text-red-500' : 'text-text-primary dark:text-text-primary-dark'}`}>
                    {formatCurrency(data.saldoFinal)}
                  </span>
                </div>
                
                {index < monthlyData.length - 1 && (
                  <div className="h-px bg-gray-100 dark:bg-gray-800/50 mt-8" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AccountBalanceDetails;
