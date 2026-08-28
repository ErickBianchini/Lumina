import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ChevronLeft, ChevronRight, PieChart as PieChartIcon, 
  Activity, BarChart3, Filter, MoreVertical 
} from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useAccounts } from '../context/AccountContext';
import { TransactionType } from '../types';
import { getCategoryIcon } from '../utils/transactionUtils';
import { AccountAvatar } from './transaction/BankIcons';
import { 
  startOfMonth, endOfMonth, isWithinInterval, parseISO, format, 
  subMonths, addMonths, isSameMonth, subYears, addYears, isSameYear,
  startOfYear, endOfYear, getWeekOfMonth, getDay, getMonth, getDate, eachDayOfInterval
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart, Pie 
} from 'recharts';

type MainTab = 'pie' | 'line' | 'bar';
type PieSubTab = 'receitas_cat' | 'receitas_conta' | 'despesas_fixas_var' | 'receitas_var';
type LineSubTab = 'despesa_semana' | 'despesa_mes' | 'despesa_ano';
type BarSubTab = 'balanco_mensal' | 'fluxo_anual' | 'despesa_dia_semana';

const FIXED_CATEGORIES = ['Casa', 'Educação', 'Saúde', 'Seguro', 'Impostos'];
const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

const Charts: React.FC = () => {
  const navigate = useNavigate();
  const { allTransactions } = useTransactions();
  const { accounts } = useAccounts();
  
  const [mainTab, setMainTab] = useState<MainTab>('pie');
  const [pieTab, setPieTab] = useState<PieSubTab>('receitas_cat');
  const [lineTab, setLineTab] = useState<LineSubTab>('despesa_mes');
  const [barTab, setBarTab] = useState<BarSubTab>('balanco_mensal');
  
  const [currentDate, setCurrentDate] = useState(new Date());

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };
  
  const isYearly = (mainTab === 'line' && lineTab === 'despesa_ano') || 
                   (mainTab === 'bar' && (barTab === 'fluxo_anual' || barTab === 'balanco_mensal'));
  
  const start = isYearly ? startOfYear(currentDate) : startOfMonth(currentDate);
  const end = isYearly ? endOfYear(currentDate) : endOfMonth(currentDate);

  const periodTransactions = useMemo(() => {
    return allTransactions.filter(t => {
      const tDate = parseISO(t.date);
      return isWithinInterval(tDate, { start, end });
    });
  }, [allTransactions, start, end]);

  const handlePrevDate = () => {
    setCurrentDate(prev => isYearly ? subYears(prev, 1) : subMonths(prev, 1));
  };

  const handleNextDate = () => {
    setCurrentDate(prev => isYearly ? addYears(prev, 1) : addMonths(prev, 1));
  };

  const isNextDisabled = isYearly ? isSameYear(currentDate, new Date()) : isSameMonth(currentDate, new Date());

  // Pie Chart Rendering
  const renderPieChart = () => {
    let data: any[] = [];
    let total = 0;
    
    if (pieTab === 'receitas_cat') {
      const incomes = periodTransactions.filter(t => t.type === TransactionType.INCOME);
      const grouped = incomes.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      
      data = Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
      total = incomes.reduce((sum, t) => sum + t.amount, 0);
    } else if (pieTab === 'receitas_conta') {
      const incomes = periodTransactions.filter(t => t.type === TransactionType.INCOME);
      const grouped = incomes.reduce((acc, t) => {
        const account = accounts.find(a => a.id === t.accountId);
        const accName = account ? account.name : 'Outra Conta';
        acc[accName] = (acc[accName] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      data = Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
      total = incomes.reduce((sum, t) => sum + t.amount, 0);
    } else if (pieTab === 'despesas_fixas_var') {
      const expenses = periodTransactions.filter(t => t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE);
      let fixas = 0;
      let varExp = 0;
      expenses.forEach(t => {
        if (FIXED_CATEGORIES.includes(t.category)) fixas += t.amount;
        else varExp += t.amount;
      });
      if (fixas > 0) data.push({ name: 'Fixas', value: fixas });
      if (varExp > 0) data.push({ name: 'Variáveis', value: varExp });
      total = fixas + varExp;
    } else if (pieTab === 'receitas_var') {
      const incomes = periodTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
      const expenses = periodTransactions.filter(t => t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE);
      const varExpenses = expenses.filter(t => !FIXED_CATEGORIES.includes(t.category)).reduce((sum, t) => sum + t.amount, 0);
      if (incomes > 0) data.push({ name: 'Receitas', value: incomes });
      if (varExpenses > 0) data.push({ name: 'Desp. Variáveis', value: varExpenses });
      total = incomes + varExpenses;
    }

    if (total > 0) {
      data = data.map(d => ({ ...d, percent: ((d.value / total) * 100).toFixed(2) }));
    }

    const pieColor = pieTab.includes('receitas') && pieTab !== 'receitas_var' ? 'text-green-500' : 'text-red-500';

    return (
      <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
        <div className="h-72 w-full relative mb-8 outline-none focus:outline-none">
          {data.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="100%" style={{ outline: 'none' }}>
                <PieChart style={{ outline: 'none' }}>
                  <Pie data={data} cx="50%" cy="50%" innerRadius={90} outerRadius={120} paddingAngle={0} dataKey="value" stroke="none">
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ outline: 'none' }} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className={`text-2xl font-medium ${pieColor}`}>{formatCurrency(total)}</span>
                <span className="text-sm text-text-secondary flex items-center mt-1">Total <ChevronRight className="w-4 h-4 ml-1 rotate-90" /></span>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-secondary">Sem dados no período</div>
          )}
        </div>

        <div className="w-full space-y-4 px-2">
          {data.map((item, index) => {
            const isAccountTab = pieTab === 'receitas_conta';
            const account = isAccountTab ? accounts.find(a => a.name === item.name) : null;
            return (
              <div key={index} className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: COLORS[index % COLORS.length] + '20', color: COLORS[index % COLORS.length] }}>
                    {isAccountTab && account ? (
                      <AccountAvatar account={account} size={24} />
                    ) : (
                      getCategoryIcon(item.name)
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">{item.name}</p>
                    <p className="text-xs text-text-secondary">Porcentagem</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium" style={{ color: COLORS[index % COLORS.length] }}>{formatCurrency(item.value)}</p>
                  <p className="text-xs text-text-secondary">{item.percent}%</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Line Chart Rendering
  const renderLineChart = () => {
    let data: any[] = [];
    let total = 0;
    
    const expenses = periodTransactions.filter(t => t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE);
    total = expenses.reduce((sum, t) => sum + t.amount, 0);

    if (lineTab === 'despesa_semana') {
      const grouped = expenses.reduce((acc, t) => {
        const tDate = parseISO(t.date);
        const week = `Sem. ${getWeekOfMonth(tDate)}`;
        acc[week] = (acc[week] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      // Ensure all weeks up to 5 are there for structure
      for (let i = 1; i <= 5; i++) {
        data.push({ name: `Sem. ${i}`, value: grouped[`Sem. ${i}`] || 0 });
      }
    } else if (lineTab === 'despesa_mes') {
      const daysInMonth = eachDayOfInterval({ start, end });
      const grouped = expenses.reduce((acc, t) => {
        const day = getDate(parseISO(t.date));
        acc[day] = (acc[day] || 0) + t.amount;
        return acc;
      }, {} as Record<number, number>);
      
      data = daysInMonth.map(d => ({
        name: getDate(d),
        value: grouped[getDate(d)] || 0
      }));
    } else if (lineTab === 'despesa_ano') {
      const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
      const grouped = expenses.reduce((acc, t) => {
        const monthIndex = getMonth(parseISO(t.date));
        acc[monthIndex] = (acc[monthIndex] || 0) + t.amount;
        return acc;
      }, {} as Record<number, number>);
      
      data = months.map((m, i) => ({
        name: m,
        value: grouped[i] || 0
      }));
    }

    return (
      <div className="animate-in fade-in zoom-in-95 duration-200">
        <div className="h-72 w-full mb-6 relative outline-none focus:outline-none">
           {total > 0 ? (
            <ResponsiveContainer width="100%" height="100%" style={{ outline: 'none' }}>
              <AreaChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888815" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                <RechartsTooltip 
                  cursor={false}
                  contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' }} 
                  itemStyle={{ color: '#14b8a6' }}
                  formatter={(value: number) => formatCurrency(value)} 
                />
                <Area type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" style={{ outline: 'none' }} />
              </AreaChart>
            </ResponsiveContainer>
           ) : (
             <div className="w-full h-full flex items-center justify-center text-text-secondary">Sem dados no período</div>
           )}
        </div>
        <div className="px-2 pb-6">
          <p className="text-xl font-medium text-text-primary dark:text-text-primary-dark">
            Total <span className="font-bold">{formatCurrency(total)}</span>
          </p>
        </div>
      </div>
    );
  };

  // Bar Chart Rendering
  const renderBarChart = () => {
    let data: any[] = [];
    
    if (barTab === 'balanco_mensal' || barTab === 'fluxo_anual') {
      const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
      
      const monthlyData = months.map(m => ({ name: m, Receitas: 0, Despesas: 0, Saldo: 0 }));
      
      periodTransactions.forEach(t => {
        const monthIndex = getMonth(parseISO(t.date));
        if (t.type === TransactionType.INCOME) {
          monthlyData[monthIndex].Receitas += t.amount;
        } else if (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) {
          monthlyData[monthIndex].Despesas += t.amount;
        }
      });
      
      monthlyData.forEach(d => {
        d.Saldo = d.Receitas - d.Despesas;
      });
      
      data = monthlyData;
    } else if (barTab === 'despesa_dia_semana') {
      const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      data = days.map(d => ({ name: d, Despesas: 0 }));
      
      const expenses = periodTransactions.filter(t => t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE);
      expenses.forEach(t => {
        const dayIndex = getDay(parseISO(t.date));
        data[dayIndex].Despesas += t.amount;
      });
    }

    return (
      <div className="animate-in fade-in zoom-in-95 duration-200">
        <div className="h-72 w-full mb-6 outline-none focus:outline-none">
          <ResponsiveContainer width="100%" height="100%" style={{ outline: 'none' }}>
            {barTab === 'balanco_mensal' ? (
              <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888815" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                <RechartsTooltip 
                  cursor={false}
                  contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' }}
                  formatter={(value: number) => formatCurrency(value)} 
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} style={{ outline: 'none' }} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} style={{ outline: 'none' }} />
              </BarChart>
            ) : barTab === 'fluxo_anual' ? (
              <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888815" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                <RechartsTooltip 
                  cursor={false}
                  contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' }}
                  formatter={(value: number) => formatCurrency(value)} 
                />
                <Bar dataKey="Saldo" radius={[4, 4, 0, 0]} style={{ outline: 'none' }}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.Saldo >= 0 ? '#10b981' : '#ef4444'} style={{ outline: 'none' }} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888815" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888888', fontSize: 10 }} tickFormatter={(value) => `R$${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                <RechartsTooltip 
                  cursor={false}
                  contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: '#fff', outline: 'none' }}
                  formatter={(value: number) => formatCurrency(value)} 
                />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={32} style={{ outline: 'none' }} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const getSubTabs = () => {
    if (mainTab === 'pie') {
      return [
        { id: 'receitas_cat', label: 'Receitas por categoria' },
        { id: 'receitas_conta', label: 'Receitas por conta' },
        { id: 'despesas_fixas_var', label: 'Despesas fixas X variáveis' },
        { id: 'receitas_var', label: 'Receitas X variáveis' },
      ];
    }
    if (mainTab === 'line') {
      return [
        { id: 'despesa_semana', label: 'Despesa na semana' },
        { id: 'despesa_mes', label: 'Despesas do mês' },
        { id: 'despesa_ano', label: 'Despesas por ano' },
      ];
    }
    return [
      { id: 'balanco_mensal', label: 'Balanço mensal' },
      { id: 'fluxo_anual', label: 'Fluxo de caixa anual' },
      { id: 'despesa_dia_semana', label: 'Despesa X dia da semana' },
    ];
  };

  const subTabs = getSubTabs();
  const currentSubTab = mainTab === 'pie' ? pieTab : mainTab === 'line' ? lineTab : barTab;
  const setSubTab = (id: string) => {
    if (mainTab === 'pie') setPieTab(id as PieSubTab);
    else if (mainTab === 'line') setLineTab(id as LineSubTab);
    else setBarTab(id as BarSubTab);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24">
      {/* Header */}
      <div className="bg-background dark:bg-background-dark shadow-sm sticky top-0 z-10 border-b border-gray-100 dark:border-white/5">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-primary dark:text-text-primary-dark">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Gráficos</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary">
              <Filter className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:max-w-3xl lg:max-w-5xl py-6 space-y-6">
        
        {/* Main Tab Segmented Control */}
        <div className="bg-gray-200 dark:bg-white/5 rounded-full p-1.5 flex max-w-[280px] mx-auto mb-2">
          <button 
            onClick={() => setMainTab('pie')} 
            className={`flex-1 flex justify-center py-2.5 rounded-full transition-colors ${mainTab === 'pie' ? 'bg-white dark:bg-white/10 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <PieChartIcon className={`w-5 h-5 ${mainTab === 'pie' ? 'text-primary' : ''}`} />
          </button>
          <button 
            onClick={() => setMainTab('line')} 
            className={`flex-1 flex justify-center py-2.5 rounded-full transition-colors ${mainTab === 'line' ? 'bg-white dark:bg-white/10 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <Activity className={`w-5 h-5 ${mainTab === 'line' ? 'text-primary' : ''}`} />
          </button>
          <button 
            onClick={() => setMainTab('bar')} 
            className={`flex-1 flex justify-center py-2.5 rounded-full transition-colors ${mainTab === 'bar' ? 'bg-white dark:bg-white/10 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            <BarChart3 className={`w-5 h-5 ${mainTab === 'bar' ? 'text-primary' : ''}`} />
          </button>
        </div>

        {/* Sub Tabs */}
        <div className="overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 flex gap-2">
          {subTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                currentSubTab === tab.id
                  ? 'bg-primary/10 border-primary/20 text-primary dark:bg-primary/20 dark:border-primary/30 dark:text-primary'
                  : 'bg-transparent border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Date Selector */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={handlePrevDate}
            className="p-2 text-text-secondary hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-base sm:text-lg font-medium text-text-primary dark:text-text-primary-dark uppercase tracking-wide">
              {isYearly ? format(currentDate, 'yyyy') : format(currentDate, 'MMMM', { locale: ptBR })}
            </span>
          </div>

          <button 
            onClick={handleNextDate}
            className="p-2 text-text-secondary hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
            disabled={isNextDisabled}
          >
            <ChevronRight className={`w-6 h-6 ${isNextDisabled ? 'opacity-30' : ''}`} />
          </button>
        </div>

        {/* Chart Area */}
        <div className="bg-white dark:bg-white/5 rounded-3xl md:p-6 md:shadow-sm md:border border-black/5 dark:border-white/5">
          {mainTab === 'pie' && renderPieChart()}
          {mainTab === 'line' && renderLineChart()}
          {mainTab === 'bar' && renderBarChart()}
        </div>

      </div>
    </div>
  );
};

export default Charts;
