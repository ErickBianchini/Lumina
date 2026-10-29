import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from './AuthContext';

export type CreditCardTheme = 'colorful' | 'default';

interface SettingsContextType {
  showExpenseChart: boolean;
  setShowExpenseChart: (show: boolean) => void;
  showCreditCards: boolean;
  setShowCreditCards: (show: boolean) => void;
  showTransactionSummary: boolean;
  setShowTransactionSummary: (show: boolean) => void;
  creditCardTheme: CreditCardTheme;
  setCreditCardTheme: (theme: CreditCardTheme) => void;
  profileImage: string | null;
  setProfileImage: (image: string | null) => void;
  geminiModel: 'flash' | 'pro';
  setGeminiModel: (model: 'flash' | 'pro') => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_app_settings';

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [showExpenseChart, setShowExpenseChart] = useState(true);
  const [showCreditCards, setShowCreditCards] = useState(true);
  const [showTransactionSummary, setShowTransactionSummary] = useState(true);
  const [creditCardTheme, setCreditCardTheme] = useState<CreditCardTheme>('colorful');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [geminiModel, setGeminiModel] = useState<'flash' | 'pro'>('flash');
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useAuth();

    // Load settings
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.showExpenseChart !== undefined) setShowExpenseChart(parsed.showExpenseChart);
        if (parsed.showCreditCards !== undefined) setShowCreditCards(parsed.showCreditCards);
        if (parsed.showTransactionSummary !== undefined) setShowTransactionSummary(parsed.showTransactionSummary);
        if (parsed.creditCardTheme === 'colorful' || parsed.creditCardTheme === 'default') {
          setCreditCardTheme(parsed.creditCardTheme);
        }
        if (parsed.profileImage !== undefined) setProfileImage(parsed.profileImage);
        if (parsed.geminiModel !== undefined) setGeminiModel(parsed.geminiModel);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    
    if (user) {
      const unsub = onSnapshot(doc(db, `users/${user.uid}/settings/main`), (docSnap) => {
        if (docSnap.exists()) {
          const parsed = docSnap.data();
          if (parsed.showExpenseChart !== undefined) setShowExpenseChart(parsed.showExpenseChart);
          if (parsed.showCreditCards !== undefined) setShowCreditCards(parsed.showCreditCards);
          if (parsed.showTransactionSummary !== undefined) setShowTransactionSummary(parsed.showTransactionSummary);
          if (parsed.creditCardTheme === 'colorful' || parsed.creditCardTheme === 'default') {
            setCreditCardTheme(parsed.creditCardTheme);
          }
          if (parsed.profileImage !== undefined) setProfileImage(parsed.profileImage);
          if (parsed.geminiModel !== undefined) setGeminiModel(parsed.geminiModel);
        } else if (stored && !localStorage.getItem(STORAGE_KEY + '_migrated_' + user.uid)) {
          // migrate
          const parsed = JSON.parse(stored);
          setDoc(doc(db, `users/${user.uid}/settings/main`), parsed).then(() => {
             localStorage.setItem(STORAGE_KEY + '_migrated_' + user.uid, 'true');
          });
        } else {
          localStorage.setItem(STORAGE_KEY + '_migrated_' + user.uid, 'true');
        }
      });
      setIsLoaded(true);
      return () => unsub();
    }
    setIsLoaded(true);
  }, [user]);

    // Save settings
  useEffect(() => {
    if (!isLoaded) return;
    const settings = {
      showExpenseChart,
      showCreditCards,
      showTransactionSummary,
      creditCardTheme,
      profileImage,
      geminiModel
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      // Fallback
    }
    if (user) {
      setDoc(doc(db, `users/${user.uid}/settings/main`), settings, { merge: true }).catch(e => {
        if (e.code === 'resource-exhausted') {
           console.warn('Document too large');
           setDoc(doc(db, `users/${user.uid}/settings/main`), { ...settings, profileImage: null }, { merge: true });
        }
      });
    }
  }, [showExpenseChart, showCreditCards, showTransactionSummary, creditCardTheme, profileImage, geminiModel, isLoaded, user]);

  return (
    <SettingsContext.Provider value={{
      showExpenseChart,
      setShowExpenseChart,
      showCreditCards,
      setShowCreditCards,
      showTransactionSummary,
      setShowTransactionSummary,
      creditCardTheme,
      setCreditCardTheme,
      profileImage,
      setProfileImage,
      geminiModel,
      setGeminiModel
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