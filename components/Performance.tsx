import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HelpCircle, ChevronLeft, ChevronRight, Share2, ArrowRight, PiggyBank, Wallet, Grid, BarChart3, PieChart, TrendingDown } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useCreditCards } from '../context/CreditCardContext';
import { subMonths, addMonths, format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TransactionType } from '../types';

const Performance: React.FC = () => {
 const navigate = useNavigate();
 const { allTransactions, calculateMonthlyBalance } = useTransactions();
 const { creditCards } = useCreditCards();

 const [currentDate, setCurrentDate] = useState(new Date());

 const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
 const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

 const previousDate = subMonths(currentDate, 1);
 const currentMonth = calculateMonthlyBalance(allTransactions, currentDate);
 const previousMonth = calculateMonthlyBalance(allTransactions, previousDate);

 // 1. Savings Rate
 const isNegativeEconomy = currentMonth.expense > currentMonth.income;
 const savingsRate = currentMonth.income > 0 
 ? ((currentMonth.income - currentMonth.expense) / currentMonth.income) * 100 
 : (currentMonth.expense > 0 ? -100 : 0);

 // 2. Balance Stats
 const currentBalance = currentMonth.income - currentMonth.expense;
 const prevBalance = previousMonth.income - previousMonth.expense;
 
 const balanceDiff = currentBalance - prevBalance;
 let balanceIncreasePct = 0;
 if (prevBalance !== 0) {
 balanceIncreasePct = (balanceDiff / Math.abs(prevBalance)) * 100;
 } else if (currentBalance > 0) {
 balanceIncreasePct = 100;
 } else if (currentBalance < 0) {
 balanceIncreasePct = -100;
 }

 const expensesPct = currentMonth.income > 0 
 ? (currentMonth.expense / currentMonth.income) * 100 
 : (currentMonth.expense > 0 ? 100 : 0);

 // 3. Top Category
 const topCategoryData = useMemo(() => {
 const start = startOfMonth(currentDate);
 const end = endOfMonth(currentDate);
 const currentMonthStr = format(currentDate, 'yyyy-MM');
 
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

 const top = Object.entries(grouped)
 .map(([category, amount]) => ({ category, amount }))
 .sort((a, b) => b.amount - a.amount)[0];

 if (!top) return null;

 // Calculate 12-month average for this category
 const start12 = subMonths(start, 12);
 const past12MonthsExpenses = allTransactions.filter(t => {
 if (t.type === TransactionType.EXPENSE && t.isPaid !== false && t.category === top.category) {
 const tDate = parseISO(t.date);
 return isWithinInterval(tDate, { start: start12, end });
 }
 return false;
 });

 const total12Months = past12MonthsExpenses.reduce((sum, t) => sum + t.amount, 0);
 const avgMonthlyCategoryExpense = total12Months / 12;

 // Calculate avg monthly income for the last 12 months
 const past12MonthsIncomes = allTransactions.filter(t => {
 if (t.type === TransactionType.INCOME && t.isPaid !== false) {
 const tDate = parseISO(t.date);
 return isWithinInterval(tDate, { start: start12, end });
 }
 return false;
 });
 const total12MonthsIncome = past12MonthsIncomes.reduce((sum, t) => sum + t.amount, 0);
 const avgMonthlyIncome = total12MonthsIncome / 12;

 const currentPct = currentMonth.income > 0 ? (top.amount / currentMonth.income) * 100 : 0;
 const avgPct = avgMonthlyIncome > 0 ? (avgMonthlyCategoryExpense / avgMonthlyIncome) * 100 : 0;

 return {
 category: top.category,
 currentPct,
 avgPct
 };
 }, [allTransactions, currentDate, creditCards, currentMonth.income]);

 const formatCurrency = (value: number) => {
 return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
 };

 const handleShare = (section: string) => {
 if (navigator.share) {
 navigator.share({
 title: `Meu Desempenho - ${section}`,
 text: `Confira meu desempenho financeiro no Lumina Finance!`,
 }).catch(console.error);
 }
 };

 return (
 <div className="min-h-screen bg-background dark:bg-background-dark font-sans animate-in fade-in duration-300">
 {/* Header */}
 <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
 <div className="flex items-center gap-2">
 <button onClick={() => navigate('/menu')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
 <ArrowLeft className="w-6 h-6" />
 </button>
 <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Meu Desempenho</h1>
 </div>
 <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
 <HelpCircle className="w-6 h-6" />
 </button>
 </div>

 <div className="flex-1 overflow-y-auto pb-24 md:pb-12 max-w-4xl mx-auto">
 <div className="px-5 pt-4 pb-8 space-y-2">
 <h2 className="text-2xl font-bold text-text-primary dark:text-white leading-tight">
 Qual meu desempenho utilizando o Lumina Finance?
 </h2>
 <p className="text-sm text-text-secondary dark:text-text-secondary-dark leading-relaxed">
 Baseado nos seus gastos e receitas, esse é o seu desempenho mensal utilizando o Lumina Finance.
 </p>
 </div>

 {/* Month Selector */}
 <div className="flex items-center justify-center gap-8 py-6 mb-4">
 <button onClick={handlePrevMonth} className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors">
 <ChevronLeft className="w-5 h-5" />
 </button>
 <span className="text-sm font-bold text-primary uppercase tracking-widest w-24 text-center">
 {format(currentDate, 'MMMM', { locale: ptBR })}
 </span>
 <button onClick={handleNextMonth} className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors">
 <ChevronRight className="w-5 h-5" />
 </button>
 </div>

 {/* Timeline Container */}
 <div className="px-5">
 <div className="relative pl-6">
 {/* The vertical line */}
 <div className="absolute top-2 bottom-0 left-[7px] w-0.5 bg-gray-200 dark:bg-gray-800" />
 
 {/* Timeline Item 1: Economia */}
 <div className="relative mb-10">
 <div className="absolute -left-[29px] top-1.5 w-4 h-4 rounded-full bg-primary border-[3px] border-background dark:border-background-dark shadow-sm" />
 <h3 className="text-xl font-bold text-text-primary dark:text-white mb-4">Economia</h3>
 <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50">
 <div className="flex justify-between items-start mb-6">
 {isNegativeEconomy ? (
 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight max-w-[200px]">
 Em {format(currentDate, 'MMMM', { locale: ptBR })}, você teve<br/>
 <span className="text-2xl font-bold text-red-500 my-1 block">
 muitos gastos
 </span> 
 superando suas receitas.
 </p>
 ) : (
 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight max-w-[200px]">
 Em {format(currentDate, 'MMMM', { locale: ptBR })}, você economizou<br/>
 <span className="text-3xl font-bold text-green-500 my-1 block">
 {savingsRate.toFixed(0)}%
 </span> 
 dos seus ganhos
 </p>
 )}
 <div className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 ${isNegativeEconomy ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
 {isNegativeEconomy ? (
 <TrendingDown className={`w-10 h-10 text-red-500`} />
 ) : (
 <PiggyBank className="w-10 h-10 text-green-500" />
 )}
 </div>
 </div>
 
 <button className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wide mb-6">
 Ver projeção de saldo <ArrowRight className="w-4 h-4" />
 </button>
 
 <div className="flex justify-end">
 <button onClick={() => handleShare('Economia')} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 text-primary font-medium hover:bg-primary/5 transition-colors text-sm">
 <Share2 className="w-4 h-4" /> Compartilhar
 </button>
 </div>
 </div>
 </div>

 {/* Timeline Item 2: Balanço mensal */}
 <div className="relative mb-10">
 <div className="absolute -left-[29px] top-1.5 w-4 h-4 rounded-full bg-primary border-[3px] border-background dark:border-background-dark shadow-sm" />
 <h3 className="text-xl font-bold text-text-primary dark:text-white mb-4">Balanço mensal</h3>
 <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50">
 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight mb-8">
 No mês de {format(currentDate, 'MMMM', { locale: ptBR })}, o seu balanço mensal foi de <span className={`font-bold ${currentBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>{formatCurrency(currentBalance)}</span>,
 <span className={`font-bold block my-1 ${balanceIncreasePct > 0 ? 'text-green-500' : balanceIncreasePct < 0 ? 'text-red-500' : 'text-gray-500'}`}>
 {balanceIncreasePct > 0 ? '+' : ''}{balanceIncreasePct.toFixed(1)}% {balanceIncreasePct >= 0 ? 'a mais' : 'a menos'}
 </span> 
 que o mês anterior
 </p>

 <div className="flex items-center gap-4 mb-6 bg-gray-50 dark:bg-black/20 p-4 rounded-2xl">
 <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
 <Wallet className="w-7 h-7 text-primary" />
 </div>
 <p className="text-sm text-text-secondary dark:text-gray-400 font-medium leading-snug">
 Você gastou <span className="text-text-primary dark:text-white font-bold">{expensesPct.toFixed(1)}%</span> de suas receitas em despesas efetuadas
 </p>
 </div>
 
 <button onClick={() => navigate('/charts')} className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wide mb-6">
 Ver gráfico de balanço mensal <ArrowRight className="w-4 h-4" />
 </button>
 
 <div className="flex justify-end">
 <button onClick={() => handleShare('Balanço mensal')} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 text-primary font-medium hover:bg-primary/5 transition-colors text-sm">
 <Share2 className="w-4 h-4" /> Compartilhar
 </button>
 </div>
 </div>
 </div>

 {/* Timeline Item 3: Categorias */}
 <div className="relative mb-6">
 <div className="absolute -left-[29px] top-1.5 w-4 h-4 rounded-full bg-primary border-[3px] border-background dark:border-background-dark shadow-sm" />
 <h3 className="text-xl font-bold text-text-primary dark:text-white mb-4">Categorias</h3>
 <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50">
 {topCategoryData ? (
 <>
 <div className="flex justify-between items-start mb-6">
 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight max-w-[200px]">
 Sua categoria mais utilizada neste mês é <br/>
 <span className="text-text-primary dark:text-white font-bold block mt-1">{topCategoryData.category}.</span>
 </p>
 <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary shadow-sm border border-primary/20">
 <Grid className="w-8 h-8" />
 </div>
 </div>

 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight mb-4">
 Você gastou <span className="text-red-500 font-bold">{topCategoryData.currentPct.toFixed(1)}%</span> da sua receita nessa categoria, seu percentual médio mensal é de <span className="text-primary font-bold">{topCategoryData.avgPct.toFixed(1)}%</span>.
 </p>

 <p className="text-xs text-text-secondary/70 dark:text-gray-500 mb-8 italic">
 * O percentual médio mensal considera até os últimos 12 meses de gastos na categoria.
 </p>
 </>
 ) : (
 <p className="text-lg text-text-secondary dark:text-gray-300 font-medium leading-tight mb-8">
 Não há gastos suficientes neste mês para gerar insights por categoria.
 </p>
 )}
 
 <button onClick={() => navigate('/charts')} className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wide mb-6">
 Ver gráfico de despesas por categoria <ArrowRight className="w-4 h-4" />
 </button>
 
 <div className="flex justify-end">
 <button onClick={() => handleShare('Categorias')} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 text-primary font-medium hover:bg-primary/5 transition-colors text-sm">
 <Share2 className="w-4 h-4" /> Compartilhar
 </button>
 </div>
 </div>
 </div>
 
 {/* End of Timeline dot */}
 <div className="relative h-4">
 <div className="absolute -left-[29px] top-0 w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-800 border-[3px] border-background dark:border-background-dark" />
 </div>

 </div>
 </div>
 </div>

 {/* Bottom Fixed Action */}
 <div className="fixed bottom-0 left-0 right-0 p-4 bg-background dark:bg-background-dark">
 <button 
 onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
 className="w-full py-4 bg-primary text-white rounded-2xl font-bold uppercase tracking-wide text-sm shadow-sm active:scale-[0.98] transition-transform"
 >
 Voltar ao topo
 </button>
 </div>
 </div>
 );
};

export default Performance;
