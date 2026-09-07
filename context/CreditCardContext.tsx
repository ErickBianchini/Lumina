import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';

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
  const { data: creditCards, add, update, remove } = useFirestoreCollection<CreditCard>('creditCards', STORAGE_KEY);

  const addCreditCard = async (cardData: Omit<CreditCard, 'id' | 'currentValue'>) => {
    const newCard: CreditCard = {
      ...cardData,
      id: crypto.randomUUID(),
      currentValue: 0
    };
    await add(newCard);
  };

  const deleteCreditCard = async (id: string) => {
    await remove(id);
  };

  const updateCreditCardValue = async (id: string, amount: number) => {
    const card = creditCards.find(c => c.id === id);
    if (card) {
      await update({ ...card, currentValue: card.currentValue + amount });
    }
  };

  const markInvoiceAsPaid = async (cardId: string, invoiceMonth: string) => {
    const card = creditCards.find(c => c.id === cardId);
    if (card) {
      await update({
        ...card,
        paidInvoices: {
          ...(card.paidInvoices || {}),
          [invoiceMonth]: new Date().toISOString()
        }
      });
    }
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
