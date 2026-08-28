import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, CreditCard, PieChart, Eye, EyeOff } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAccounts } from '../context/AccountContext';
import { AccountAvatar } from './transaction/BankIcons';

const Switch = ({ checked, onCheckedChange }: { checked: boolean, onCheckedChange: (c: boolean) => void }) => (
  <div 
    className={`w-12 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
    onClick={() => onCheckedChange(!checked)}
  >
    <div className={`bg-white w-5 h-5 rounded-full shadow-sm transform transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
  </div>
);

const HomeSettings: React.FC = () => {
  const navigate = useNavigate();
  const { 
    showExpenseChart, setShowExpenseChart,
    showCreditCards, setShowCreditCards,
    showTransactionSummary
    // setShowTransactionSummary could be added here if we wanted to toggle the summary cards too
  } = useSettings();
  
  const { accounts, toggleAccountVisibility } = useAccounts();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-6 flex flex-col font-sans">
      <div className="container max-w-lg mx-auto px-4 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-4 p-4 md:px-0 md:py-6">
          <button onClick={() => navigate('/menu')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Tela Inicial</h1>
        </div>

        <div className="space-y-6">
          {/* General Section */}
          <section>
            <h2 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              Elementos Visuais
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
              
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                    <PieChart size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">Gráficos de Despesas</p>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Exibir gráfico de rosca na tela inicial</p>
                  </div>
                </div>
                <Switch checked={showExpenseChart} onCheckedChange={setShowExpenseChart} />
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">Cartões de Crédito</p>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Exibir seção de cartões na tela inicial</p>
                  </div>
                </div>
                <Switch checked={showCreditCards} onCheckedChange={setShowCreditCards} />
              </div>

            </div>
          </section>

          {/* Accounts Section */}
          <section>
            <h2 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              Contas Visíveis
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
              {accounts.map((account, index) => (
                <div 
                  key={account.id}
                  className={`flex items-center justify-between p-4 ${index !== accounts.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                      <AccountAvatar account={account} size={40} shape="circulo" />
                    </div>
                    <div>
                        <p className="font-medium text-text-primary dark:text-text-primary-dark">{account.name}</p>
                        <p className="text-xs text-text-secondary dark:text-text-secondary-dark">{account.type || 'Conta'}</p>
                    </div>
                  </div>
                  <Switch 
                    checked={account.isVisible !== false} 
                    onCheckedChange={() => toggleAccountVisibility(account.id)} 
                  />
                </div>
              ))}
              
              {accounts.length === 0 && (
                <div className="p-6 text-center text-text-secondary dark:text-text-secondary-dark text-sm">
                  Nenhuma conta cadastrada.
                </div>
              )}
            </div>
            <p className="px-4 py-2 text-xs text-text-secondary dark:text-text-secondary-dark">
              Contas desativadas não aparecerão na lista "Minhas contas" da tela inicial, mas continuarão existindo no app.
            </p>
          </section>
        </div>

      </div>
    </div>
  );
};

export default HomeSettings;