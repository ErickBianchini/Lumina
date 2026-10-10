import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useFirestoreCollection } from './useFirestoreCollection';
import { Transaction, TransactionType, GroupedTransactions, MonthBalance } from '../types';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, addMonths, subMonths, compareDesc, isSameDay, addDays, isAfter } from 'date-fns';
import { useCreditCards } from '../context/CreditCardContext';
import { useAccounts } from '../context/AccountContext';

interface TransactionsContextType {
  transactions: GroupedTransactions[];
  allTransactions: Transaction[];
  currentDate: Date;
  transactionType: TransactionType | null;
  setTransactionType: (type: TransactionType | null) => void;
  editingTransaction: Transaction | undefined;
  setEditingTransaction: (t: Transaction | undefined) => void;
  startEditTransaction: (t: Transaction) => void;
  isAddMenuOpen: boolean;
  setIsAddMenuOpen: (isOpen: boolean) => void;
  handlePreviousMonth: () => void;
  handleNextMonth: () => void;
  handleSelectMonth: (date: Date) => void;
  handleAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  handleEditTransaction: (t: Transaction) => void;
  handleDeleteTransaction: (id: string) => void;
  calculateMonthlyBalance: (transactions: Transaction[], date: Date) => MonthBalance;
  calculateTotalBalance: (transactions: Transaction[]) => number;
  getPredictedBalanceImpact: (date: Date, accountId?: string) => number;
  getHistoricalBalance: (currentBalance: number, date: Date, accountId?: string) => number;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_finance_transactions_v3';

// Dummy data generator for first time load
const generateInitialData = (): Transaction[] => {
  return [];
};

interface TransactionsProviderProps {
  children: ReactNode;
}

export const TransactionsProvider: React.FC<TransactionsProviderProps> = ({ children }) => {
  const { data: allTransactions, add, update, remove } = useFirestoreCollection<Transaction>('transactions', STORAGE_KEY);
  const { creditCards, updateCreditCardValue } = useCreditCards();
  const { updateAccountBalance } = useAccounts();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const handlePreviousMonth = () => setCurrentDate(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1));
  const handleSelectMonth = (date: Date) => setCurrentDate(date);

  const startEditTransaction = (t: Transaction) => {
    setEditingTransaction(t);
    setTransactionType(t.type);
  };

  const handleAddTransaction = async (t: Omit<Transaction, 'id'>) => {
    const hasRecurrence = t.recurrence && t.recurrence !== 'none' && t.recurrenceCount && t.recurrenceCount > 1;
    const recurrenceGroupId = hasRecurrence ? crypto.randomUUID() : undefined;
    
    const generatedTransactions: Transaction[] = [];
    
    if (hasRecurrence && t.recurrenceCount) {
      const baseDate = parseISO(t.date);
      const count = t.recurrenceCount;
      const baseDescription = t.description;

      for (let i = 0; i < count; i++) {
        let nextDate = baseDate;
        if (t.recurrence === 'daily') {
          nextDate = addDays(baseDate, i);
        } else if (t.recurrence === 'weekly') {
          nextDate = addDays(baseDate, i * 7);
        } else if (t.recurrence === 'monthly' || t.recurrence === 'installments') {
          nextDate = addMonths(baseDate, i);
        }

        let nextInvoiceMonth = t.invoiceMonth;
        if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
          const invoiceDate = parseISO(t.invoiceMonth + '-01');
          nextInvoiceMonth = format(addMonths(invoiceDate, i), 'yyyy-MM');
        }

        const isFuture = i > 0;

        generatedTransactions.push({
          ...t,
          id: crypto.randomUUID(),
          recurrenceId: recurrenceGroupId,
          date: format(nextDate, 'yyyy-MM-dd'),
          invoiceMonth: nextInvoiceMonth,
          description: count > 1 ? `${baseDescription} (${i + 1}/${count})` : baseDescription,
          isPaid: t.type === TransactionType.CREDIT_CARD_EXPENSE ? t.isPaid : (isFuture ? false : (t.isPaid ?? true)),
          createdAt: new Date().toISOString()
        });
      }
    } else {
      generatedTransactions.push({ 
        ...t, 
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString()
      });
    }
    
    for (const trans of generatedTransactions) {
      await add(trans);
    }
    setTransactionType(null);
    setEditingTransaction(undefined);
  };

  const handleEditTransaction = async (updatedT: Transaction) => {
    await update(updatedT);
    setTransactionType(null);
    setEditingTransaction(undefined);
  };

  const handleDeleteTransaction = async (id: string) => {
    const transToDelete = allTransactions.find(t => t.id === id);
    if (transToDelete) {
      const wasPaid = transToDelete.isPaid !== false;
      if (wasPaid) {
        if (transToDelete.type === TransactionType.CREDIT_CARD_EXPENSE && transToDelete.creditCardId) {
          await updateCreditCardValue(transToDelete.creditCardId, -transToDelete.amount);
        } else if (transToDelete.accountId) {
          const revertAmount = transToDelete.type === TransactionType.INCOME 
            ? -transToDelete.amount 
            : transToDelete.amount; 
          await updateAccountBalance(transToDelete.accountId, revertAmount);
        }
      }
      await remove(id);
    }
  };

  const calculateMonthlyBalance = (transactions: Transaction[], date: Date): MonthBalance => {
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const currentMonthStr = format(date, 'yyyy-MM');

    const monthlyData = transactions.filter(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        return t.invoiceMonth === currentMonthStr;
      }
      const tDate = parseISO(t.date);
      return isWithinInterval(tDate, { start, end });
    });

    const isTransactionPaid = (t: Transaction) => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        const creditCard = creditCards.find(c => c.id === t.creditCardId);
        return creditCard?.paidInvoices?.[t.invoiceMonth] !== undefined;
      }
      return t.isPaid !== false;
    };

    const income = monthlyData.filter(t => t.type === TransactionType.INCOME && isTransactionPaid(t)).reduce((acc, t) => acc + t.amount, 0);
    const expense = monthlyData.filter(t => (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) && isTransactionPaid(t)).reduce((acc, t) => acc + t.amount, 0);

    return { income, expense, total: income - expense };
  };

  const calculateTotalBalance = (transactions: Transaction[]): number => {
    const isTransactionPaid = (t: Transaction) => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        const creditCard = creditCards.find(c => c.id === t.creditCardId);
        return creditCard?.paidInvoices?.[t.invoiceMonth] !== undefined;
      }
      return t.isPaid !== false;
    };

    return transactions.filter(isTransactionPaid).reduce((acc, t) => {
      if (t.type === TransactionType.INCOME) return acc + t.amount;
      if (t.type === TransactionType.EXPENSE || t.type === TransactionType.CREDIT_CARD_EXPENSE) return acc - t.amount;
      return acc;
    }, 0);
  };

  // Group transactions for the view
  const getGroupedTransactions = (): GroupedTransactions[] => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const currentMonthStr = format(currentDate, 'yyyy-MM');

    const monthlyData = allTransactions.filter(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth) {
        return t.invoiceMonth === currentMonthStr;
      }
      const tDate = parseISO(t.date);
      return isWithinInterval(tDate, { start, end });
    }).sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)));

    // Group by Day
    const grouped: Record<string, Transaction[]> = {};
    monthlyData.forEach(t => {
      if (!grouped[t.date]) grouped[t.date] = [];
      grouped[t.date].push(t);
    });

    return Object.entries(grouped).map(([date, items]) => ({
      date,
      items,
      total: items.reduce((acc, t) => {
        return t.type === TransactionType.INCOME ? acc + t.amount : acc - t.amount;
      }, 0)
    })).sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)));
  };

  const getPredictedBalanceImpact = (date: Date, accountId?: string): number => {
    const targetDate = endOfMonth(date);
    
    return allTransactions.filter(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE) return false;
      if (accountId && t.accountId !== accountId) return false;
      return true;
    }).reduce((acc, t) => {
      const isAfterTarget = isAfter(parseISO(t.date), targetDate);
      const isPaid = t.isPaid !== false;
      
      const amount = (t.type === TransactionType.INCOME) ? t.amount : -t.amount;
      
      if (isPaid && isAfterTarget) {
        // Was paid in the future, remove it from target month's perspective
        return acc - amount;
      } else if (!isPaid && !isAfterTarget) {
        // Is unpaid, but on or before target date, include it
        return acc + amount;
      }
      
      return acc;
    }, 0);
  };

  const getHistoricalBalance = (currentBalance: number, date: Date, accountId?: string): number => {
    const targetDate = endOfMonth(date);
    const now = new Date();
    
    // If future or current month, just apply the impact
    if (startOfMonth(date) >= startOfMonth(now)) {
      return currentBalance + getPredictedBalanceImpact(date, accountId);
    }
    
    // For past months, check if there are any transactions on or before targetDate
    const hasTransactionsBefore = allTransactions.some(t => {
      if (t.type === TransactionType.CREDIT_CARD_EXPENSE) return false;
      if (accountId && t.accountId !== accountId) return false;
      return parseISO(t.date) <= targetDate;
    });
    
    if (!hasTransactionsBefore) {
      return 0; // Return zero if account essentially didn't exist/had no activity yet
    }
    
    return currentBalance + getPredictedBalanceImpact(date, accountId);
  };

  return (
    <TransactionsContext.Provider value={{
      transactions: getGroupedTransactions(),
      allTransactions,
      currentDate,
      transactionType,
      setTransactionType,
      editingTransaction,
      setEditingTransaction,
      startEditTransaction,
      isAddMenuOpen,
      setIsAddMenuOpen,
      handlePreviousMonth,
      handleNextMonth,
      handleSelectMonth,
      handleAddTransaction,
      handleEditTransaction,
      handleDeleteTransaction,
      calculateMonthlyBalance,
      calculateTotalBalance,
      getPredictedBalanceImpact,
      getHistoricalBalance
    }}>
      {children}
    </TransactionsContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (!context) throw new Error("useTransactions must be used within a TransactionsProvider");
  return context;
};