import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Account {
  id: string;
  name: string;
  balance: number;
  icon?: string;
  color?: string;
  photoUrl?: string | null;
  type?: string;
  isVisible?: boolean; // New property to control home screen visibility
}

interface AccountContextType {
  accounts: Account[];
  addAccount: (data: { name: string; balance: string; photoUrl: string | null; color?: string; type?: string }) => void;
  deleteAccount: (id: string) => void;
  updateAccountBalance: (id: string, amount: number) => void;
  toggleAccountVisibility: (id: string) => void;
  getTotalBalance: () => string;
}

const AccountContext = createContext<AccountContextType | undefined>(undefined);

export const AccountProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>([
    { id: '1', name: 'Nubank', balance: 2450.00, color: '#820AD1', photoUrl: 'bank:nubank', type: 'Conta Pagamento', isVisible: true },
    { id: '2', name: 'Inter', balance: 150.20, color: '#FF7A00', photoUrl: 'bank:inter', type: 'Conta Corrente', isVisible: true },
    { id: '3', name: 'Itaú', balance: 12000.50, color: '#EC7000', photoUrl: 'bank:itau', type: 'Conta Corrente', isVisible: true },
    { id: '4', name: 'Carteira', balance: 250.00, color: '#14b8a6', photoUrl: null, type: 'Dinheiro', isVisible: true },
  ]);

  const addAccount = (data: { name: string; balance: string; photoUrl: string | null; color?: string; type?: string }) => {
    const newAccount: Account = {
      id: crypto.randomUUID(),
      name: data.name,
      balance: parseFloat(data.balance.replace(',', '.')) || 0,
      photoUrl: data.photoUrl,
      color: data.color || '#6b7280',
      type: data.type || 'Conta Corrente',
      isVisible: true
    };
    setAccounts([...accounts, newAccount]);
  };

  const deleteAccount = (id: string) => {
    setAccounts(accounts.filter(a => a.id !== id));
  };

  const updateAccountBalance = (id: string, amount: number) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, balance: acc.balance + amount };
      }
      return acc;
    }));
  };

  const toggleAccountVisibility = (id: string) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === id) {
        return { ...acc, isVisible: acc.isVisible === undefined ? false : !acc.isVisible };
      }
      return acc;
    }));
  };

  const getTotalBalance = () => {
    const total = accounts.reduce((acc, curr) => acc + curr.balance, 0);
    return total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <AccountContext.Provider value={{ accounts, addAccount, deleteAccount, updateAccountBalance, toggleAccountVisibility, getTotalBalance }}>
      {children}
    </AccountContext.Provider>
  );
};

export const useAccounts = () => {
  const context = useContext(AccountContext);
  if (!context) throw new Error("useAccounts must be used within an AccountProvider");
  return context;
};