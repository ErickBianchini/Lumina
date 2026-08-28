
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Wallet2, MoreVertical, Plus } from "lucide-react";
import BottomNav from "./BottomNav";
import CreditCardDisplay from "./credit-card/CreditCardDisplay";
import CreateCardDialog from "./credit-card/CreateCardDialog";
import ConfirmDialog from "./ConfirmDialog";
import { useCreditCards } from "../context/CreditCardContext";
import { useAccounts } from "../context/AccountContext";
import { useTransactions } from "../hooks/useTransactions";
import { getCurrentInvoiceMonth, getInvoiceTotal, getClosedInvoices, getUsedLimit } from "../utils/transactionUtils";
import { parse, format } from "date-fns";
import { ptBR } from "date-fns/locale";

const Cards = () => {
  const [activeTab, setActiveTab] = useState<'abertas' | 'fechadas'>('abertas');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { creditCards, addCreditCard, deleteCreditCard, markInvoiceAsPaid } = useCreditCards();
  const { accounts, updateAccountBalance } = useAccounts();
  const { allTransactions } = useTransactions();

  const handleAddCard = (data: { description: string; brand: string; limit: string; closingDay: number; dueDay: number; accountId?: string }) => {
    addCreditCard(data);
    setIsDialogOpen(false);
  };

  const handleDeleteCard = (id: string) => {
    setDeleteCardId(id);
  };

  const confirmDeleteCard = () => {
    if (deleteCardId) {
      deleteCreditCard(deleteCardId);
      setDeleteCardId(null);
    }
  };

  const handlePayInvoice = (cardId: string, invoiceMonth: string, accountId?: string, totalAmount?: number) => {
    markInvoiceAsPaid(cardId, invoiceMonth);
    if (accountId && totalAmount) {
      updateAccountBalance(accountId, -totalAmount);
    }
  };

  const formatInvoiceMonth = (invoiceMonthStr: string, dueDay?: number) => {
    try {
      const date = parse(invoiceMonthStr, 'yyyy-MM', new Date());
      const monthName = format(date, 'MMM', { locale: ptBR }).toUpperCase();
      return dueDay ? `${dueDay} ${monthName}` : monthName;
    } catch {
      return invoiceMonthStr;
    }
  };

  // Find all closed invoices across all cards
  const allClosedInvoices: Array<{ card: any, invoiceMonth: string, total: number, limitValue: number, accountName?: string }> = [];
  creditCards.forEach(card => {
    const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
    const currentInvoiceMonth = getCurrentInvoiceMonth(card.closingDay);
    const closed = getClosedInvoices(allTransactions, card.id, currentInvoiceMonth);
    const account = accounts.find(a => a.id === card.accountId);
    
    closed.forEach(inv => {
      allClosedInvoices.push({
        card,
        invoiceMonth: inv.invoiceMonth,
        total: inv.total,
        limitValue,
        accountName: account?.name
      });
    });
  });

  // Sort descending by invoiceMonth
  allClosedInvoices.sort((a, b) => b.invoiceMonth.localeCompare(a.invoiceMonth));

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 flex flex-col font-sans">
      <div className="container max-w-lg mx-auto px-4 md:ml-64 md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6 px-0">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors md:hidden">
                <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-xl md:text-2xl font-medium text-text-primary dark:text-text-primary-dark">Cartão de crédito</h1>
          </div>
          <div className="flex items-center gap-4 text-text-primary dark:text-text-primary-dark">
            <Wallet2 className="w-6 h-6" />
            <button className="w-6 h-6 flex items-center justify-center">
              <MoreVertical size={24} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex justify-center p-4 mb-4">
          <div className="bg-gray-200 dark:bg-white/5 rounded-full p-1 flex shadow-inner">
            <button 
              onClick={() => setActiveTab('abertas')} 
              className={`px-8 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'abertas' ? 'text-primary bg-white dark:bg-white/10 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
            >
              ABERTAS
            </button>
            <button 
              onClick={() => setActiveTab('fechadas')} 
              className={`px-8 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'fechadas' ? 'text-primary bg-white dark:bg-white/10 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
            >
              FECHADAS
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-0">
          {activeTab === 'abertas' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
              {creditCards.length > 0 ? (
                <>
                      {creditCards.map(card => {
                        const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
                        const account = accounts.find(a => a.id === card.accountId);
                        
                        const currentInvoiceMonth = getCurrentInvoiceMonth(card.closingDay);
                        const currentValue = getInvoiceTotal(allTransactions, card.id, currentInvoiceMonth);
                        const usedLimitValue = getUsedLimit(allTransactions, card.id, card.paidInvoices);
                        
                        return (
                        <CreditCardDisplay 
                            key={card.id} 
                            cardId={card.id} 
                            cardName={card.description} 
                            brandName={card.brand} 
                            currentValue={currentValue}
                            usedLimitValue={usedLimitValue}
                            limitValue={limitValue} 
                            dueDate={formatInvoiceMonth(currentInvoiceMonth, card.dueDay)} 
                            accountName={account?.name}
                            onDelete={handleDeleteCard}
                        />
                        );
                    })}
                </>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-white/5 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                  <Wallet2 className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                    Nenhum cartão cadastrado
                  </p>
                  <button onClick={() => setIsDialogOpen(true)} className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl transition-colors font-medium shadow-lg shadow-primary/20">
                    Adicionar novo cartão
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
              {allClosedInvoices.length > 0 ? (
                allClosedInvoices.map((inv, index) => {
                  const paidDate = inv.card.paidInvoices?.[inv.invoiceMonth];
                  return (
                  <CreditCardDisplay 
                    key={`${inv.card.id}-${inv.invoiceMonth}-${index}`} 
                    cardId={inv.card.id} 
                    cardName={inv.card.description} 
                    brandName={inv.card.brand} 
                    currentValue={inv.total} 
                    limitValue={inv.limitValue} 
                    dueDate={formatInvoiceMonth(inv.invoiceMonth, inv.card.dueDay)} 
                    accountName={inv.accountName}
                    isClosedInvoice={true}
                    paidDate={paidDate}
                    onPayInvoice={() => handlePayInvoice(inv.card.id, inv.invoiceMonth, inv.card.accountId, inv.total)}
                    // Do not allow deleting cards from closed invoices tab directly
                  />
                )})
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60 animate-in fade-in zoom-in-95">
                   <Wallet2 className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                   <p className="text-text-secondary dark:text-text-secondary-dark text-lg">
                     Não há faturas fechadas
                   </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* FAB - Add Card */}
      <button 
        onClick={() => setIsDialogOpen(true)}
        className="fixed bottom-24 md:bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-dark text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95 z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      <CreateCardDialog 
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleAddCard}
      />

      <ConfirmDialog
        open={!!deleteCardId}
        onOpenChange={(open) => !open && setDeleteCardId(null)}
        title="Excluir Cartão"
        description="Tem certeza que deseja excluir este cartão? Esta ação não pode ser desfeita."
        onConfirm={confirmDeleteCard}
      />

      <BottomNav />
    </div>
  );
};

export default Cards;
