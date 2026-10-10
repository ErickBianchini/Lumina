
import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import Activity from './components/activity/Activity';
import { TransactionsProvider, useTransactions } from './hooks/useTransactions';
import Menu from './components/Menu';
import Calendar from './components/Calendar';
import Cards from './components/Cards';
import Home from './components/Home';
import Terms from './components/Terms';
import Help from './components/Help';
import AboutApp from './components/AboutApp';
import Accounts from './components/Accounts';
import AccountDetails from './components/AccountDetails';
import AccountBalanceDetails from './components/AccountBalanceDetails';
import Categories from './components/Categories';
import MonthlyBalance from './components/MonthlyBalance';
import Goals from './components/goals/Goals';
import GoalDetails from './components/goals/GoalDetails';
import Tags from './components/Tags';
import Parcels from './components/Parcels';
import Calculator from './components/Calculator';
import HomeSettings from './components/HomeSettings';
import Performance from './components/Performance';
import Charts from './components/Charts';
import Chat from './components/Chat';
import TransactionForm from './components/TransactionForm';
import Settings from './components/Settings';
import EditProfile from './components/EditProfile';
import Login from './components/Login';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ThemeProvider } from './context/ThemeContext';
import { CreditCardProvider } from './context/CreditCardContext';
import { AccountProvider } from './context/AccountContext';
import { CategoryProvider } from './context/CategoryContext';
import { GoalProvider } from './context/GoalContext';
import { ParcelProvider } from './context/ParcelContext';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';

import { LanguageProvider } from './context/LanguageContext';
import { Sidebar } from './components/Sidebar';
import { SidebarProvider, useSidebar } from './context/SidebarContext';

const GlobalTransactionForm: React.FC = () => {
  const { transactionType, editingTransaction } = useTransactions();
  const location = useLocation();

  if (transactionType) {
    return <TransactionForm 
      type={transactionType} 
      editTransaction={editingTransaction || location.state?.editTransaction} 
    />;
  }
  return null;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const ProtectedAppRoutes = () => {
  const { isCollapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark">
      <Sidebar />
      <main className={`min-h-screen transition-all duration-300 ${isCollapsed ? 'md:pl-20' : 'md:pl-64'}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/accounts/:accountId" element={<AccountDetails />} />
          <Route path="/accounts/:accountId/balance" element={<AccountBalanceDetails />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/tags" element={<Tags />} />
          <Route path="/monthly-balance" element={<MonthlyBalance />} />
          <Route path="/parcels" element={<Parcels />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/goals/:goalId" element={<GoalDetails />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/help" element={<Help />} />
          <Route path="/about-app" element={<AboutApp />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/cards-settings" element={<HomeSettings />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/charts" element={<Charts />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/edit-profile" element={<EditProfile />} />
        </Routes>
      </main>
      <GlobalTransactionForm />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <SidebarProvider>
            <SettingsProvider>
              <CreditCardProvider>
                <TransactionsProvider>
                  <AccountProvider>
                    <CategoryProvider>
                      <GoalProvider>
                        <ParcelProvider>
                          <HashRouter>
                            <ScrollToTop />
                            <div className="min-h-screen bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark transition-colors duration-200">
                              <Routes>
                                <Route path="/login" element={<Login />} />
                                <Route path="*" element={
                                  <ProtectedRoute>
                                    <ProtectedAppRoutes />
                                  </ProtectedRoute>
                                } />
                              </Routes>
                            </div>
                          </HashRouter>
                        </ParcelProvider>
                      </GoalProvider>
                    </CategoryProvider>
                  </AccountProvider>
                </TransactionsProvider>
              </CreditCardProvider>
            </SettingsProvider>
          </SidebarProvider>
        </AuthProvider>
      </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
