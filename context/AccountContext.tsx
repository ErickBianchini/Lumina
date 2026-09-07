import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';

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

const STORAGE_KEY = 'lumina_finance_accounts_v3';

export const AccountProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { data: accounts, add, update, remove } = useFirestoreCollection<Account>('accounts', STORAGE_KEY);

  const addAccount = async (data: { name: string; balance: string; photoUrl: string | null; color?: string; type?: string }) => {
    const newAccount: Account = {
      id: crypto.randomUUID(),
      name: data.name,
      balance: parseFloat(data.balance.replace(',', '.')) || 0,
      photoUrl: data.photoUrl,
      color: data.color || '#6b7280',
      type: data.type || 'Conta Corrente',
      isVisible: true
    };
    await add(newAccount);
  };

  const deleteAccount = async (id: string) => {
    await remove(id);
  };

  const updateAccountBalance = async (id: string, amount: number) => {
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      await update({ ...acc, balance: acc.balance + amount });
    }
  };

  const toggleAccountVisibility = async (id: string) => {
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      await update({ ...acc, isVisible: acc.isVisible === undefined ? false : !acc.isVisible });
    }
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