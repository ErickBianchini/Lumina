import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMonths, subMonths } from "date-fns";
import { MessageSquare, Bell, Plus, Sparkles } from "lucide-react";
import Header from "./Header";
import ExpenseChart from "./ExpenseChart";
import CreditCards from "./CreditCards";
import BottomNav from "./BottomNav";
import MonthSelector from "./activity/MonthSelector";
import { FinancialDashboardSummary } from "./FinancialDashboardSummary";
import { useAccounts } from "../context/AccountContext";
import { useTransactions } from "../hooks/useTransactions";
import { useSettings } from "../context/SettingsContext";
import { useAuth } from "../context/AuthContext";
import { PWAInstallButton } from "./PWAInstallButton";
import { useLanguage } from '../context/LanguageContext';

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
 const { user } = useAuth();
 const { setIsAddMenuOpen } = useTransactions();
 const { showExpenseChart, showCreditCards, profileImage } = useSettings();
 const { t } = useLanguage();

 const handlePreviousMonth = () => {
   setCurrentDate(prevDate => subMonths(prevDate, 1));
 };

 const handleNextMonth = () => {
   setCurrentDate(prevDate => addMonths(prevDate, 1));
 };

 const handleSelectMonth = (date: Date) => {
   setCurrentDate(date);
 };

 const userFirstName = user?.displayName?.split(' ')[0] || 'Erick';

 return (
   <div className="min-h-screen bg-background dark:bg-background-dark pb-24 md:pb-12 font-sans">
     <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
       
       {/* DESKTOP HEADER BAR (hidden on mobile) */}
       <div className="hidden md:flex items-center justify-between gap-6 mb-8 p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
         {/* User Greeting Zone */}
         <div className="flex items-center gap-3.5 shrink-0">
           <Avatar className="w-11 h-11 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
             {profileImage || user?.photoURL ? (
               <img src={profileImage || user?.photoURL || ''} alt="Profile" className="w-full h-full object-cover rounded-xl" />
             ) : (
               <AvatarFallback className="bg-primary flex items-center justify-center w-full h-full text-white text-lg font-bold rounded-xl shadow-md shadow-primary/20">
                 {user?.displayName?.charAt(0) || 'E'}
               </AvatarFallback>
             )}
           </Avatar>
           <div className="flex flex-col">
             <span className="text-xs text-text-secondary dark:text-text-secondary-dark">{t('Bem-vindo,')}</span>
             <span className="text-text-primary dark:text-text-primary-dark font-bold text-lg leading-tight">
               {userFirstName}
             </span>
           </div>
         </div>

         {/* Compact Month Selector in Center */}
         <div className="w-72 shrink-0">
           <MonthSelector 
             currentDate={currentDate} 
             onPreviousMonth={handlePreviousMonth} 
             onNextMonth={handleNextMonth} 
             onSelectMonth={handleSelectMonth} 
           />
         </div>

         {/* Desktop Action Zone */}
         <div className="flex items-center gap-2 shrink-0">
           {/* Primary Action Button: Nova Movimentação */}
           <button
             onClick={() => setIsAddMenuOpen(true)}
             className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm shadow-md shadow-primary/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
           >
             <Plus size={18} />
             <span>Nova Movimentação</span>
           </button>

           <PWAInstallButton />

           <button 
             className="p-2.5 text-text-secondary dark:text-text-secondary-dark hover:text-primary hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors relative"
             onClick={() => navigate('/chat')} 
             aria-label="Chat com IA"
             title="Chat com IA Lumina"
           >
             <MessageSquare size={20} />
             <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
           </button>

           <button 
             className="p-2.5 text-text-secondary dark:text-text-secondary-dark hover:text-primary hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors"
             aria-label="Notificações"
             title="Notificações"
           >
             <Bell size={20} />
           </button>
         </div>
       </div>

       {/* MOBILE TOP BAR (hidden on desktop) */}
       <div className="md:hidden flex justify-between items-center gap-4 mb-4 px-0">
         <div className="flex items-center gap-3">
           <Avatar className="w-10 h-10 rounded-lg">
             {profileImage || user?.photoURL ? (
               <img src={profileImage || user?.photoURL || ''} alt="Profile" className="w-full h-full object-cover rounded-lg" />
             ) : (
               <AvatarFallback className="bg-primary flex items-center justify-center w-full h-full text-white text-lg font-bold rounded-lg shadow-lg shadow-primary/20">
                 {user?.displayName?.charAt(0) || 'E'}
               </AvatarFallback>
             )}
           </Avatar>
           <div className="flex flex-col">
             <span className="text-xs text-text-secondary dark:text-text-secondary-dark">{t('Bem-vindo,')}</span>
             <span className="text-text-primary dark:text-text-primary-dark font-bold text-lg leading-none">
               {userFirstName}
             </span>
           </div>
         </div>
         <div className="flex items-center gap-1">
           <PWAInstallButton />
           <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors" onClick={() => navigate('/chat')} aria-label="Chat com IA">
             <MessageSquare size={20} />
           </button>
           <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors" aria-label="Notificações">
             <Bell size={20} />
           </button>
         </div>
       </div>

       {/* Mobile Month Selector */}
       <div className="md:hidden max-w-lg mx-auto my-4">
         <MonthSelector 
           currentDate={currentDate} 
           onPreviousMonth={handlePreviousMonth} 
           onNextMonth={handleNextMonth} 
           onSelectMonth={handleSelectMonth} 
         />
       </div>

       {/* RESPONSIVE MAIN DASHBOARD GRID (12 Columns on Desktop) */}
       <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
         
         {/* LEFT / MAIN COLUMN (8 Columns on Large Viewports) */}
         <div className="lg:col-span-7 xl:col-span-8 space-y-6">
           {/* Financial Summary 4-Indicator Cards */}
           <FinancialDashboardSummary currentDate={currentDate} />

           {/* Category Chart Section */}
           {showExpenseChart && (
             <ExpenseChart currentDate={currentDate} />
           )}
         </div>

         {/* RIGHT / SECONDARY COLUMN (4 Columns on Large Viewports) */}
         <div className="lg:col-span-5 xl:col-span-4 space-y-6 mt-6 lg:mt-0">
           {/* Minhas Contas Section */}
           <div className="bg-white dark:bg-white/5 rounded-2xl p-5 border border-gray-100 dark:border-gray-800/80 shadow-sm">
             <Header currentDate={currentDate} />
           </div>

           {/* Credit Cards Section */}
           {showCreditCards && (
             <div className="bg-white dark:bg-white/5 rounded-2xl p-5 border border-gray-100 dark:border-gray-800/80 shadow-sm">
               <CreditCards />
             </div>
           )}
         </div>

       </div>

     </div>

     {/* Mobile Bottom Navigation Bar (Hidden on desktop) */}
     <BottomNav />
   </div>
 );
};

export default Home;