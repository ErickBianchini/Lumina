import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator as CalcIcon, DollarSign, Percent, Clock, RefreshCw, PlusCircle, TrendingUp, Home } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type CalculatorType = 'simple' | 'compound' | 'financing' | 'roi';

const Calculator: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CalculatorType>('simple');

  // State for inputs
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'yearly'>('monthly');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  
  // Financing specific
  const [downPayment, setDownPayment] = useState('');
  const [tableType, setTableType] = useState<'price' | 'sac'>('price');
  
  // ROI specific
  const [finalValue, setFinalValue] = useState('');

  // State for results
  const [result, setResult] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (activeTab === 'simple' || activeTab === 'compound') {
      const p = parseFloat(principal) || 0;
      const r = parseFloat(rate) / 100 || 0;
      const t = parseFloat(time) || 0;
      const m = parseFloat(monthlyContribution) || 0;

      if ((p === 0 && m === 0) || t <= 0) {
        setResult(null);
        setChartData([]);
        return;
      }

      let total = 0;
      let totalInvested = p + (m * 12 * t);
      const newData = [];

      if (activeTab === 'simple') {
        let currentCapital = p;
        let accumulatedInterest = 0;
        
        newData.push({ ano: 0, Total: p, Investido: p });

        for (let year = 1; year <= t; year++) {
          let yearInterest = currentCapital * r;
          let yearContributed = m * 12;
          
          accumulatedInterest += yearInterest;
          currentCapital += yearContributed;

          newData.push({
            ano: year,
            Investido: Math.round(p + (m * 12 * year)),
            Total: Math.round(p + (m * 12 * year) + accumulatedInterest)
          });
        }
        total = p + (m * 12 * t) + accumulatedInterest;
      } else {
        const n = frequency === 'monthly' ? 12 : 1;
        const ratePerPeriod = r / n;
        
        newData.push({ ano: 0, Total: p, Investido: p });

        for (let year = 1; year <= t; year++) {
          let yearTotal = p * Math.pow(1 + ratePerPeriod, n * year);
          
          if (m > 0) {
             const periodsContributed = year * 12;
             const monthlyRate = r / 12;
             if (monthlyRate > 0) {
                 const fvContributions = m * ((Math.pow(1 + monthlyRate, periodsContributed) - 1) / monthlyRate);
                 yearTotal += fvContributions;
             } else {
                 yearTotal += m * periodsContributed;
             }
          }
          
          newData.push({
            ano: year,
            Investido: Math.round(p + (m * 12 * year)),
            Total: Math.round(yearTotal)
          });
        }
        total = newData[newData.length - 1].Total;
      }

      setResult({ 
        total: total, 
        interest: total - totalInvested,
        invested: totalInvested
      });
      setChartData(newData);
    } else if (activeTab === 'financing') {
      const p = parseFloat(principal) || 0;
      const d = parseFloat(downPayment) || 0;
      const r = parseFloat(rate) / 100 || 0;
      const t = parseFloat(time) || 0;

      const loanAmount = p - d;
      const months = t * 12;
      const monthlyRate = r / 12;

      if (loanAmount <= 0 || t <= 0 || r <= 0) {
        setResult(null);
        setChartData([]);
        return;
      }

      let totalPaid = 0;
      let firstInstallment = 0;
      let lastInstallment = 0;
      const newData = [];

      if (tableType === 'price') {
        const pmt = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
        totalPaid = pmt * months;
        firstInstallment = pmt;
        lastInstallment = pmt;

        let balance = loanAmount;
        newData.push({ ano: 0, Saldo: balance });
        for(let m = 1; m <= months; m++) {
           const interest = balance * monthlyRate;
           const amortization = pmt - interest;
           balance -= amortization;
           if (m % 12 === 0 || m === months) {
               newData.push({ ano: (m / 12).toFixed(1), Saldo: Math.max(0, Math.round(balance)) });
           }
        }
      } else {
        const amortization = loanAmount / months;
        totalPaid = 0;
        let balance = loanAmount;
        
        firstInstallment = amortization + (balance * monthlyRate);
        
        newData.push({ ano: 0, Saldo: balance });
        for(let m = 1; m <= months; m++) {
           const interest = balance * monthlyRate;
           const pmt = amortization + interest;
           totalPaid += pmt;
           if (m === months) lastInstallment = pmt;
           balance -= amortization;
           
           if (m % 12 === 0 || m === months) {
               newData.push({ ano: (m / 12).toFixed(1), Saldo: Math.max(0, Math.round(balance)) });
           }
        }
      }

      setResult({
        loanAmount,
        total: totalPaid,
        interest: totalPaid - loanAmount,
        firstInstallment,
        lastInstallment
      });
      setChartData(newData);
    } else if (activeTab === 'roi') {
      const p = parseFloat(principal) || 0; 
      const f = parseFloat(finalValue) || 0;
      
      if (p <= 0 || f === 0) {
        setResult(null);
        setChartData([]);
        return;
      }
      
      const profit = f - p;
      const roiPercentage = (profit / p) * 100;
      
      setResult({
        profit,
        roiPercentage
      });
      setChartData([]);
    }
  }, [principal, rate, time, frequency, activeTab, monthlyContribution, downPayment, tableType, finalValue]);

  const resetCalculator = () => {
    setPrincipal('');
    setRate('');
    setTime('');
    setMonthlyContribution('');
    setResult(null);
    setChartData([]);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-6 flex flex-col font-sans">
      <div className="container max-w-lg mx-auto px-4 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 p-4 md:px-0 md:py-6">
          <button onClick={() => navigate('/menu')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Calculadoras</h1>
        </div>

        {/* Tabs */}
        <div className="mb-8 overflow-x-auto pb-2 -mx-4 px-4 md:overflow-visible md:pb-0 md:mx-0 md:px-0 scrollbar-hide">
          <div className="bg-gray-200 dark:bg-white/5 rounded-full p-1 flex shadow-inner min-w-max">
            <button
              onClick={() => { setActiveTab('simple'); resetCalculator(); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'simple'
                  ? 'bg-white dark:bg-white/10 text-primary shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Juros Simples
            </button>
            <button
              onClick={() => { setActiveTab('compound'); resetCalculator(); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'compound'
                  ? 'bg-white dark:bg-white/10 text-primary shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Juros Compostos
            </button>
            <button
              onClick={() => { setActiveTab('financing'); resetCalculator(); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'financing'
                  ? 'bg-white dark:bg-white/10 text-primary shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Financiamento
            </button>
            <button
              onClick={() => { setActiveTab('roi'); resetCalculator(); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === 'roi'
                  ? 'bg-white dark:bg-white/10 text-primary shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              ROI
            </button>
          </div>
        </div>

        {/* Calculator Form */}
        <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm flex-1 mb-8">
          <div className="space-y-6">
            
            {/* Principal Input */}
            <div>
              <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                <DollarSign size={16} /> {activeTab === 'financing' ? 'Valor do Imóvel/Veículo' : activeTab === 'roi' ? 'Valor Investido' : 'Valor Inicial (Principal)'}
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R$</span>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-12 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Final Value Input (ROI Only) */}
            {activeTab === 'roi' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <TrendingUp size={16} /> Valor Final
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R$</span>
                  <input
                    type="number"
                    value={finalValue}
                    onChange={(e) => setFinalValue(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-12 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Down Payment Input (Financing Only) */}
            {activeTab === 'financing' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <PlusCircle size={16} /> Valor da Entrada (Opcional)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R$</span>
                  <input
                    type="number"
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-12 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Monthly Contribution Input */}
            {(activeTab === 'simple' || activeTab === 'compound') && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <PlusCircle size={16} /> Aporte Mensal (Opcional)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R$</span>
                  <input
                    type="number"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-12 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Rate Input */}
            {activeTab !== 'roi' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <Percent size={16} /> Taxa de Juros (Anual)
                </label>
                <input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="Ex: 10"
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  step="0.01"
                />
              </div>
            )}

            {/* Time Input */}
            {activeTab !== 'roi' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <Clock size={16} /> Período (Anos)
                </label>
                <input
                  type="number"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="Ex: 5"
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                />
              </div>
            )}

            {/* Frequency Input (Compound Only) */}
            {activeTab === 'compound' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <RefreshCw size={16} /> Frequência
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as 'monthly' | 'yearly')}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors appearance-none"
                >
                  <option value="monthly">Mensal</option>
                  <option value="yearly">Anual</option>
                </select>
              </div>
            )}

            {/* Table Type Input (Financing Only) */}
            {activeTab === 'financing' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-2 flex items-center gap-2">
                  <Home size={16} /> Sistema de Amortização
                </label>
                <select
                  value={tableType}
                  onChange={(e) => setTableType(e.target.value as 'price' | 'sac')}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors appearance-none"
                >
                  <option value="price">Tabela Price (Parcelas Fixas)</option>
                  <option value="sac">Tabela SAC (Parcelas Decrescentes)</option>
                </select>
              </div>
            )}

          </div>

          {/* Results Section */}
          {result && (
            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-6 text-center">
                Resultado da Projeção
              </h3>
              
              {(activeTab === 'simple' || activeTab === 'compound') && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide mb-1">Valor Investido</p>
                    <p className="text-xl font-bold text-gray-700 dark:text-gray-300">
                      {result.invested.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide mb-1">Juros Ganhos</p>
                    <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                      {result.interest.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>

                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl text-center md:col-span-1 col-span-full">
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium uppercase tracking-wide mb-1">Total Final</p>
                    <p className="text-xl font-bold text-green-700 dark:text-green-300">
                      {result.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'financing' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide mb-1">Valor Financiado</p>
                    <p className="text-xl font-bold text-gray-700 dark:text-gray-300">
                      {result.loanAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide mb-1">Juros Totais Pagos</p>
                    <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                      {result.interest.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>

                  <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-medium uppercase tracking-wide mb-1">1ª Parcela</p>
                    <p className="text-xl font-bold text-orange-700 dark:text-orange-300">
                      {result.firstInstallment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>

                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium uppercase tracking-wide mb-1">Última Parcela</p>
                    <p className="text-xl font-bold text-red-700 dark:text-red-300">
                      {result.lastInstallment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl text-center md:col-span-2 col-span-full">
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium uppercase tracking-wide mb-1">Custo Total Final</p>
                    <p className="text-xl font-bold text-green-700 dark:text-green-300">
                      {result.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'roi' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide mb-1">Lucro / Prejuízo</p>
                    <p className={`text-xl font-bold ${result.profit >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                      {result.profit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl text-center">
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium uppercase tracking-wide mb-1">ROI (Retorno)</p>
                    <p className={`text-xl font-bold ${result.roiPercentage >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                      {result.roiPercentage.toFixed(2)}%
                    </p>
                  </div>
                </div>
              )}

              {/* Chart */}
              {chartData.length > 0 && (
                <div className="h-64 w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorInvestido" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-gray-800" />
                      <XAxis 
                        dataKey="ano" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#9ca3af', fontSize: 12 }} 
                        tickFormatter={(val) => `${val} ano`}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                        tickFormatter={(val) => `R$${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
                        width={50}
                      />
                      <Tooltip 
                        formatter={(value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        labelFormatter={(label) => `Ano ${label}`}
                        contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#fff', color: '#1f2937' }}
                      />
                      {(activeTab === 'simple' || activeTab === 'compound') && (
                        <>
                          <Area type="monotone" dataKey="Total" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                          <Area type="monotone" dataKey="Investido" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorInvestido)" />
                        </>
                      )}
                      {activeTab === 'financing' && (
                        <Area type="monotone" dataKey="Saldo" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorSaldo)" />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;