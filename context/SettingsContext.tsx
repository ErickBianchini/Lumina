import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SettingsContextType {
  showExpenseChart: boolean;
  setShowExpenseChart: (show: boolean) => void;
  showCreditCards: boolean;
  setShowCreditCards: (show: boolean) => void;
  showTransactionSummary: boolean;
  setShowTransactionSummary: (show: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_app_settings';

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [showExpenseChart, setShowExpenseChart] = useState(true);
  const [showCreditCards, setShowCreditCards] = useState(true);
  const [showTransactionSummary, setShowTransactionSummary] = useState(true);

  // Load settings
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.showExpenseChart !== undefined) setShowExpenseChart(parsed.showExpenseChart);
        if (parsed.showCreditCards !== undefined) setShowCreditCards(parsed.showCreditCards);
        if (parsed.showTransactionSummary !== undefined) setShowTransactionSummary(parsed.showTransactionSummary);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  // Save settings
  useEffect(() => {
    const settings = {
      showExpenseChart,
      showCreditCards,
      showTransactionSummary
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [showExpenseChart, showCreditCards, showTransactionSummary]);

  return (
    <SettingsContext.Provider value={{
      showExpenseChart,
      setShowExpenseChart,
      showCreditCards,
      setShowCreditCards,
      showTransactionSummary,
      setShowTransactionSummary
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within a SettingsProvider");
  return context;
};