
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMonths, subMonths } from "date-fns";
import { MessageSquare } from "lucide-react";
import Header from "./Header";
import BalancePanel from "./BalancePanel";
import TransactionSummary from "./TransactionSummary";
import ExpenseChart from "./ExpenseChart";
import CreditCards from "./CreditCards";
import BottomNav from "./BottomNav";
import MonthSelector from "./activity/MonthSelector";
import { useAccounts } from "../context/AccountContext";
import { useTransactions } from "../hooks/useTransactions";
import { useSettings } from "../context/SettingsContext";

// Simple Avatar Component since we don't have the shadcn/ui lib
const Avatar = ({ children, className = '' }: { children?: React.ReactNode; className?: string }) => (
  <div className={`relative flex shrink-0 overflow-hidden rounded-full ${className}`}>
    {children}
  </div>
);

const AvatarFallback = ({ children, className = '' }: { children?: React.ReactNode; className?: string }) => (
  <div className={`flex h-full w-full items-center justify-center rounded-full bg-muted ${className}`}>
    {children}
  </div>
);

const Home = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const navigate = useNavigate();
  
  // These hooks are initialized here to ensure context is available, 
  // though used in child components mostly.
  const { accounts } = useAccounts();
  const { calculateMonthlyBalance } = useTransactions();
  const { showExpenseChart, showCreditCards } = useSettings();

  const handlePreviousMonth = () => {
    setCurrentDate(prevDate => subMonths(prevDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prevDate => addMonths(prevDate, 1));
  };

  const handleSelectMonth = (date: Date) => {
    setCurrentDate(date);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 flex flex-col font-sans">
      <div className="container mx-auto px-4 md:ml-64 md:max-w-3xl lg:max-w-5xl pt-4">
        {/* Top Bar */}
        <div className="flex justify-between items-center gap-4 mb-4 px-0">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 rounded-lg">
              <AvatarFallback className="bg-primary flex items-center justify-center w-full h-full text-white text-lg font-bold rounded-lg shadow-lg shadow-primary/20">
                E
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark">Bem-vindo,</span>
              <span className="text-text-primary dark:text-text-primary-dark font-bold text-lg leading-none">Erick</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors" onClick={() => navigate('/chat')} aria-label="Chat com IA">
              <MessageSquare size={20} />
            </button>
            <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors" onClick={() => navigate('/menu')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2" />
                <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2" />
                <line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto my-6">
          <MonthSelector 
            currentDate={currentDate} 
            onPreviousMonth={handlePreviousMonth} 
            onNextMonth={handleNextMonth} 
            onSelectMonth={handleSelectMonth} 
          />
        </div>

        <BalancePanel currentDate={currentDate} />

        <div className={`md:grid ${showExpenseChart ? 'md:grid-cols-2 md:gap-6' : 'md:grid-cols-1'}`}>
          <div className="cursor-pointer transform transition-transform hover:scale-[1.01]">
            <TransactionSummary currentDate={currentDate} showCards={true} />
          </div>
          
          {showExpenseChart && (
            <div className="cursor-pointer transform transition-transform hover:scale-[1.01]">
              <ExpenseChart currentDate={currentDate} />
            </div>
          )}
        </div>
        
        <div className="mt-6 mb-6">
          <Header />
        </div>
        
        {showCreditCards && <CreditCards />}
      </div>
      <BottomNav />
    </div>
  );
};

export default Home;