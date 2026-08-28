
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CreditCard {
  id: string;
  description: string;
  brand: string;
  limit: string; // Stored as string to match specific parsing logic in user's component "5.000,00"
  currentValue: number;
  closingDay?: number;
  dueDay?: number;
  accountId?: string;
  paidInvoices?: Record<string, string>; // Maps invoiceMonth (e.g. '2024-05') to ISO Date string of payment
}

interface CreditCardContextType {
  creditCards: CreditCard[];
  addCreditCard: (card: Omit<CreditCard, 'id' | 'currentValue'>) => void;
  deleteCreditCard: (id: string) => void;
  updateCreditCardValue: (id: string, amount: number) => void;
  markInvoiceAsPaid: (cardId: string, invoiceMonth: string) => void;
}

const CreditCardContext = createContext<CreditCardContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_credit_cards_v3';

export const CreditCardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setCreditCards(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse credit cards", e);
        loadDefaultData();
      }
    } else {
      loadDefaultData();
    }
  }, []);

  const loadDefaultData = () => {
    setCreditCards([]);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(creditCards));
  }, [creditCards]);

  const addCreditCard = (cardData: Omit<CreditCard, 'id' | 'currentValue'>) => {
    const newCard: CreditCard = {
      ...cardData,
      id: crypto.randomUUID(),
      currentValue: 0
    };
    setCreditCards(prev => [...prev, newCard]);
  };

  const deleteCreditCard = (id: string) => {
    setCreditCards(prev => prev.filter(c => c.id !== id));
  };

  const updateCreditCardValue = (id: string, amount: number) => {
    setCreditCards(prev => prev.map(c => 
      c.id === id ? { ...c, currentValue: c.currentValue + amount } : c
    ));
  };

  const markInvoiceAsPaid = (cardId: string, invoiceMonth: string) => {
    setCreditCards(prev => prev.map(c => {
      if (c.id === cardId) {
        return {
          ...c,
          paidInvoices: {
            ...(c.paidInvoices || {}),
            [invoiceMonth]: new Date().toISOString()
          }
        };
      }
      return c;
    }));
  };

  return (
    <CreditCardContext.Provider value={{ creditCards, addCreditCard, deleteCreditCard, updateCreditCardValue, markInvoiceAsPaid }}>
      {children}
    </CreditCardContext.Provider>
  );
};

export const useCreditCards = () => {
  const context = useContext(CreditCardContext);
  if (!context) throw new Error("useCreditCards must be used within a CreditCardProvider");
  return context;
};
