import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, TransactionType, GroupedTransactions, MonthBalance } from '../types';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, addMonths, subMonths, compareDesc, isSameDay, addDays } from 'date-fns';
import { useCreditCards } from '../context/CreditCardContext';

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
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_finance_transactions';

// Dummy data generator for first time load
const generateInitialData = (): Transaction[] => {
  const today = new Date();
  return [
    { id: '1', amount: 5000, description: 'Salário', category: 'Trabalho', date: format(today, 'yyyy-MM-dd'), type: TransactionType.INCOME, accountId: '1' },
    { id: '2', amount: 150, description: 'Mercado Semanal', category: 'Alimentação', date: format(today, 'yyyy-MM-dd'), type: TransactionType.EXPENSE, accountId: '2' },
    { id: '3', amount: 49.90, description: 'Netflix', category: 'Lazer', date: format(today, 'yyyy-MM-dd'), type: TransactionType.EXPENSE, accountId: '1' },
    { id: '4', amount: 200, description: 'Uber', category: 'Transporte', date: format(new Date(new Date().setDate(today.getDate() - 2)), 'yyyy-MM-dd'), type: TransactionType.EXPENSE, accountId: '3' },
    { id: '5', amount: 1000, description: 'Freelance', category: 'Trabalho', date: format(new Date(new Date().setDate(today.getDate() - 5)), 'yyyy-MM-dd'), type: TransactionType.INCOME, accountId: '4' },
  ];
};

interface TransactionsProviderProps {
  children: ReactNode;
}

export const TransactionsProvider: React.FC<TransactionsProviderProps> = ({ children }) => {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const { creditCards } = useCreditCards();

  // Load from LocalStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setAllTransactions(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse transactions", e);
        setAllTransactions(generateInitialData());
      }
    } else {
      setAllTransactions(generateInitialData());
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (allTransactions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allTransactions));
    }
  }, [allTransactions]);

  const handlePreviousMonth = () => setCurrentDate(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1));
  const handleSelectMonth = (date: Date) => setCurrentDate(date);

  const startEditTransaction = (t: Transaction) => {
    setEditingTransaction(t);
    setTransactionType(t.type);
  };

  const handleAddTransaction = (t: Omit<Transaction, 'id'>) => {
    const baseId = crypto.randomUUID();
    
    let baseDescription = t.description;
    const isInstallment = t.type === TransactionType.CREDIT_CARD_EXPENSE && t.recurrence === 'monthly' && t.recurrenceCount && t.recurrenceCount > 1;
    
    if (isInstallment) {
      baseDescription = `${t.description} (1/${t.recurrenceCount})`;
    }

    const newTransaction: Transaction = { 
      ...t, 
      id: baseId,
      description: baseDescription,
      recurrenceId: t.recurrence && t.recurrence !== 'none' ? baseId : undefined
    };
    
    const generatedTransactions: Transaction[] = [newTransaction];
    
    if (t.recurrence && t.recurrence !== 'none') {
      const baseDate = parseISO(t.date);
      let occurrences = t.recurrenceCount !== undefined ? t.recurrenceCount - 1 : 0;
      
      if (t.recurrenceCount === undefined) {
        if (t.recurrence === 'daily') occurrences = 30; // next 30 days
        else if (t.recurrence === 'weekly') occurrences = 12; // next 12 weeks
        else if (t.recurrence === 'monthly') occurrences = 12; // next 12 months
      }
      
      for (let i = 1; i <= occurrences; i++) {
        let nextDate = baseDate;
        if (t.recurrence === 'daily') nextDate = addDays(baseDate, i);
        else if (t.recurrence === 'weekly') nextDate = addDays(baseDate, i * 7);
        else if (t.recurrence === 'monthly') nextDate = addMonths(baseDate, i);
        
        let nextInvoiceMonth = t.invoiceMonth;
        if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth && t.recurrence === 'monthly') {
           const [year, month] = t.invoiceMonth.split('-').map(Number);
           const invDate = new Date(year, month - 1 + i, 1);
           nextInvoiceMonth = format(invDate, 'yyyy-MM');
        }

        let occDescription = t.description;
        if (isInstallment) {
          occDescription = `${t.description} (${i + 1}/${t.recurrenceCount})`;
        }

        generatedTransactions.push({
          ...t,
          id: crypto.randomUUID(),
          description: occDescription,
          date: format(nextDate, 'yyyy-MM-dd'),
          recurrenceId: baseId,
          invoiceMonth: nextInvoiceMonth,
          isPaid: false
        });
      }
    }

    setAllTransactions(prev => [...prev, ...generatedTransactions]);
    setTransactionType(null); // Close modal/form
    setEditingTransaction(undefined);
  };

  const handleEditTransaction = (updatedT: Transaction) => {
    setAllTransactions(prev => prev.map(t => t.id === updatedT.id ? updatedT : t));
    setTransactionType(null);
    setEditingTransaction(undefined);
  };

  const handleDeleteTransaction = (id: string) => {
    setAllTransactions(prev => prev.filter(t => t.id !== id));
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
      calculateTotalBalance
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