import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import BottomNav from "../BottomNav";
import ActivityHeader from "./ActivityHeader";
import TransactionList from "./TransactionList";
import { useTransactions } from "../../hooks/useTransactions";
import { useAccounts } from "../../context/AccountContext";
import { useCreditCards } from "../../context/CreditCardContext";
import { TransactionType } from "../../types";
import { startOfMonth, endOfMonth, parseISO } from "date-fns";

const Activity = () => {
 const location = useLocation();
 const [currentFilter, setCurrentFilter] = useState("Atividade");
 const {
 transactionType,
 currentDate,
 transactions,
 startEditTransaction,
 handleDeleteTransaction,
 handlePreviousMonth,
 handleNextMonth,
 handleSelectMonth,
 calculateMonthlyBalance,
 allTransactions,
 getHistoricalBalance
 } = useTransactions();
 
 const { accounts, updateAccountBalance } = useAccounts();
 const { updateCreditCardValue } = useCreditCards();

 // Determine if viewing a past month to show closing balance
 const now = new Date();
 const isPastMonth = startOfMonth(currentDate) < startOfMonth(now);
 const isFutureMonth = startOfMonth(currentDate) > startOfMonth(now);

 let balanceLabel = "Saldo atual";
 if (isPastMonth) balanceLabel = "Saldo final do mês";
 if (isFutureMonth) balanceLabel = "Saldo previsto";

 const displayBalance = accounts.reduce((acc, account) => {
   return acc + getHistoricalBalance(account.balance, currentDate, account.id);
 }, 0);

 useEffect(() => {
 // Logic to scroll to top on month change could go here
 }, [currentDate]);

 const handleFilterChange = (filter: string) => {
 setCurrentFilter(filter);
 };

 const handleTransactionDelete = (id: string) => {
 const transaction = allTransactions.find(t => t.id === id);
 if (transaction) {
 if (transaction.type === TransactionType.CREDIT_CARD_EXPENSE && transaction.creditCardId) {
 updateCreditCardValue(transaction.creditCardId, -transaction.amount);
 } else if (transaction.accountId) {
 // Reverse the transaction effect on balance ONLY if it was paid
 const wasPaid = transaction.isPaid !== false;
 if (wasPaid) {
 const adjustment = transaction.type === TransactionType.INCOME 
 ? -transaction.amount 
 : transaction.amount;
 
 updateAccountBalance(transaction.accountId, adjustment);
 }
 }
 }
 handleDeleteTransaction(id);
 };

 // Filter transactions based on selected filter
 const filteredTransactions = transactions ? transactions.map(group => {
 const filteredItems = group.items.filter(transaction => {
 switch (currentFilter) {
 case "Atividade":
 return true;
 case "Receitas":
 return transaction.type === TransactionType.INCOME;
 case "Despesas":
 return transaction.type === TransactionType.EXPENSE || transaction.type === TransactionType.CREDIT_CARD_EXPENSE;
 case "Transferências":
 return transaction.type === TransactionType.TRANSFER;
 default:
 // Filter by category name
 return transaction.category === currentFilter;
 }
 });

 // Recalculate total for the filtered group
 const newTotal = filteredItems.reduce((acc, item) => {
 if (item.type === TransactionType.INCOME) {
 return acc + item.amount;
 } else {
 return acc - item.amount;
 }
 }, 0);

 return {
 ...group,
 items: filteredItems,
 total: newTotal
 };
 }).filter(group => group.items.length > 0) : [];

 // if (transactionType) {
 // return <TransactionForm 
 // type={transactionType} 
 // editTransaction={location.state?.editTransaction} 
 // />;
 // }

 return (
 <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
 <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
 <ActivityHeader 
 currentDate={currentDate}
 monthlyBalance={calculateMonthlyBalance(allTransactions, currentDate)}
 totalBalance={displayBalance}
 balanceLabel={balanceLabel}
 onPreviousMonth={handlePreviousMonth}
 onNextMonth={handleNextMonth}
 onSelectMonth={handleSelectMonth}
 onFilterChange={handleFilterChange}
 currentFilter={currentFilter}
 />

 <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm min-h-[400px]">
 {filteredTransactions && filteredTransactions.length > 0 ? (
 <TransactionList 
 transactions={filteredTransactions} 
 onEditTransaction={startEditTransaction} 
 onDeleteTransaction={handleTransactionDelete} 
 />
 ) : (
 <div className="h-full flex flex-col justify-center items-center py-20 text-center">
 <p className="text-gray-500 dark:text-gray-400 text-lg font-normal">
 {currentFilter === "Atividade" 
 ? "Não há movimentações neste período"
 : `Não há movimentações em "${currentFilter}" neste período`
 }
 </p>
 </div>
 )}
 </div>
 </div>
 <BottomNav />
 </div>
 );
};

export default Activity;