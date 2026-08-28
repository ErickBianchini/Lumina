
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
import Categories from './components/Categories';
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
import { ThemeProvider } from './context/ThemeContext';
import { CreditCardProvider } from './context/CreditCardContext';
import { AccountProvider } from './context/AccountContext';
import { CategoryProvider } from './context/CategoryContext';
import { GoalProvider } from './context/GoalContext';
import { ParcelProvider } from './context/ParcelContext';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './context/ToastContext';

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

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <SettingsProvider>
          <CreditCardProvider>
            <TransactionsProvider>
              <AccountProvider>
                <CategoryProvider>
                  <GoalProvider>
                    <ParcelProvider>
                      <HashRouter>
                        <div className="min-h-screen bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark transition-colors duration-200">
                          <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/activity" element={<Activity />} />
                            <Route path="/menu" element={<Menu />} />
                            <Route path="/calendar" element={<Calendar />} />
                            <Route path="/cards" element={<Cards />} />
                            <Route path="/accounts" element={<Accounts />} />
                            <Route path="/accounts/:accountId" element={<AccountDetails />} />
                            <Route path="/categories" element={<Categories />} />
                            <Route path="/tags" element={<Tags />} />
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
                          </Routes>
                          <GlobalTransactionForm />
                        </div>
                      </HashRouter>
                    </ParcelProvider>
                  </GoalProvider>
                </CategoryProvider>
              </AccountProvider>
            </TransactionsProvider>
          </CreditCardProvider>
        </SettingsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
