import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Scale, Wallet, CreditCard, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";
import { useAccounts } from "../context/AccountContext";
import { useTransactions } from "../hooks/useTransactions";
import { TransactionType } from "../types";
import AccountSelector from "./AccountSelector";
import { BankLogo, getBankIcon, AccountAvatar } from "./transaction/BankIcons";

// Helper components to replace shadcn/ui
const Button = ({ className = '', children, onClick }: { className?: string, children?: React.ReactNode, onClick?: () => void }) => (
  <button onClick={onClick} className={`flex items-center justify-center transition-colors ${className}`}>
    {children}
  </button>
);

const Switch = ({ checked, onCheckedChange, className }: { checked: boolean, onCheckedChange: (c: boolean) => void, className?: string }) => (
  <div 
    className={`w-12 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'} ${className}`}
    onClick={() => onCheckedChange(!checked)}
  >
    <div className={`bg-white w-5 h-5 rounded-full shadow-sm transform transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
  </div>
);

const AccountDetails = () => {
  const navigate = useNavigate();
  const { accountId } = useParams();
  const { accounts, toggleAccountVisibility } = useAccounts();
  const { allTransactions } = useTransactions();

  // Find the account by ID
  const account = accounts.find(acc => acc.id === accountId);
  
  if (!account) {
    return (
      <div className="min-h-screen bg-background dark:bg-background-dark flex items-center justify-center font-sans">
        <div className="text-center">
          <h2 className="text-xl font-medium mb-4 text-text-primary dark:text-text-primary-dark">Conta não encontrada</h2>
          <Button onClick={() => navigate("/accounts")} className="bg-primary text-white px-6 py-2 rounded-xl font-medium">
            Voltar para Contas
          </Button>
        </div>
      </div>
    );
  }

  // Calculate stats based on transactions for this account
  const accountTransactions = allTransactions.filter(t => t.accountId === accountId);
  const expensesCount = accountTransactions.filter(t => t.type === TransactionType.EXPENSE).length;
  const incomeCount = accountTransactions.filter(t => t.type === TransactionType.INCOME).length;
  const transfersCount = accountTransactions.filter(t => t.type === TransactionType.TRANSFER).length;

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
      <div className="container mx-auto px-4 md:ml-64 md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-0 py-[16px]">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/accounts")} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">
              Detalhes
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              <div className="w-6 h-6 flex flex-col gap-1 py-[6px] justify-center items-center">
                <div className="w-5 h-0.5 bg-text-primary dark:bg-text-primary-dark rounded-full"></div>
                <div className="w-5 h-0.5 bg-text-primary dark:bg-text-primary-dark rounded-full"></div>
                <div className="w-5 h-0.5 bg-text-primary dark:bg-text-primary-dark rounded-full"></div>
              </div>
            </button>
            <button onClick={() => navigate(`/accounts/${accountId}/chart`)} className="p-2 py-0 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              <Scale className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
          </div>
        </div>

        {/* Account Name Selector */}
        <div className="flex items-center justify-center mb-6">
          <AccountSelector currentAccountId={accountId || ""} />
        </div>

        {/* Balance Card */}
        <div className="mb-6 rounded-2xl p-6 text-center bg-white dark:bg-white/5 border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-sm mb-2 text-text-secondary dark:text-text-secondary-dark">Saldo atual</p>
          <p className="text-4xl font-bold mb-6 text-text-primary dark:text-text-primary-dark">
             {account.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <Button className="w-full text-white font-medium py-3 rounded-full bg-primary hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all active:scale-[0.98]">
            REAJUSTAR SALDO
          </Button>
        </div>

        {/* Account Details */}
        <div className="space-y-6">
          {/* Bank Institution */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
              <AccountAvatar account={account} size={48} shape="quadrado" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Instituição bancária</p>
              <p className="text-text-primary dark:text-text-primary-dark font-medium text-lg">
                {account.name}
              </p>
            </div>
          </div>

          {/* Account Details Grid */}
          <div className="grid grid-cols-2 gap-6">
            {/* Account Type */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 mt-1 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Tipo da conta</p>
                <p className="text-text-primary dark:text-text-primary-dark font-medium">{account.type || 'Carteira'}</p>
              </div>
            </div>

            {/* Initial Balance */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 border border-gray-400 rounded-full mt-1 flex items-center justify-center">
                <span className="text-xs text-gray-400 font-bold">$</span>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Saldo inicial</p>
                <p className="text-text-primary dark:text-text-primary-dark font-medium">
                  {account.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            </div>

            {/* Expenses Count */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 mt-1 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Quantidade de despesas</p>
                <p className="text-red-500 font-medium">{expensesCount} Despesa{expensesCount !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Income Count */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 mt-1 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Quantidade de receitas</p>
                <p className="text-green-500 font-medium">{incomeCount} Receita{incomeCount !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          {/* Transfers */}
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 mt-1 flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5 text-gray-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Quantidade de transferências</p>
              <p className="text-text-primary dark:text-text-primary-dark font-medium">{transfersCount} Transferência{transfersCount !== 1 ? 's' : ''}</p>
            </div>
          </div>

          {/* Include in Home Toggle */}
          <div className="flex items-center justify-between py-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-gray-400" />
              </div>
              <span className="text-text-primary dark:text-text-primary-dark font-medium">
                Incluir na tela inicial
              </span>
            </div>
            <Switch 
              checked={account.isVisible !== false} 
              onCheckedChange={() => toggleAccountVisibility(account.id)} 
            />
          </div>
        </div>

        {/* Floating Edit Button */}
        <button className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 hover:bg-primary-dark transition-all hover:scale-105 active:scale-95">
          <Edit className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default AccountDetails;