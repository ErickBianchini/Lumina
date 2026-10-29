
import React, { useState } from 'react';
import { GroupedTransactions, Transaction, TransactionType } from '../../types';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Edit2, Trash2, FileText, X, Calendar, CreditCard, Tag, Clock } from 'lucide-react';
import { getCategoryIcon, getCategoryColor, renderCategoryIcon, getCategoryIconName, AVAILABLE_TAGS } from '../../utils/transactionUtils';
import { useAccounts } from '../../context/AccountContext';
import { useCreditCards } from '../../context/CreditCardContext';
import { useCategoryContext } from '../../context/CategoryContext';
import ConfirmDialog from '../ConfirmDialog';

interface TransactionListProps {
  transactions: GroupedTransactions[];
  onEditTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onEditTransaction, 
  onDeleteTransaction 
}) => {
  const { accounts } = useAccounts();
  const { creditCards } = useCreditCards();
  const { customCategories } = useCategoryContext();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [deleteTransactionId, setDeleteTransactionId] = useState<string | null>(null);

  const confirmDeleteTransaction = () => {
    if (deleteTransactionId) {
      onDeleteTransaction(deleteTransactionId);
      setDeleteTransactionId(null);
      setSelectedTransaction(null); // Also close the details modal
    }
  };

  const getAccount = (id?: string) => accounts.find(a => a.id === id);
  const getCreditCard = (id?: string) => creditCards.find(c => c.id === id);

  const formatDateHeader = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    return format(date, "dd 'de' MMMM", { locale: ptBR });
  };

  const formatDateDetail = (dateStr: string) => {
    return format(parseISO(dateStr), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  return (
    <>
      <div className="space-y-6 pb-20">
        {transactions.map((group) => (
          <div key={group.date} className="space-y-3">
            <div className="flex justify-between items-end px-2">
              <h3 className="text-sm font-medium text-text-secondary dark:text-text-secondary-dark capitalize">
                {formatDateHeader(group.date)}
              </h3>
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark opacity-70">
                 {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(group.total)}
              </span>
            </div>
            
            <div className="space-y-3">
              {group.items.map((item) => {
                const isExpense = item.type === TransactionType.EXPENSE || item.type === TransactionType.CREDIT_CARD_EXPENSE;
                const isIncome = item.type === TransactionType.INCOME;
                const account = getAccount(item.accountId);
                const creditCard = getCreditCard(item.creditCardId);
                const tagData = AVAILABLE_TAGS.find(t => t.name === item.tag);
                const customCat = customCategories.find(c => c.name === item.category);
                
                return (
                  <div 
                    key={item.id}
                    onClick={() => setSelectedTransaction(item)}
                    className="group relative flex items-center justify-between bg-gray-50 dark:bg-white/5 p-4 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      {/* Icon Container with Tag Overlay */}
                      <div className="relative">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${customCat?.color ? '' : getCategoryColor(item.category)}`}
                          style={customCat?.color ? { backgroundColor: `${customCat.color}33`, color: customCat.color } : undefined}
                        >
                          {customCat?.icon
                            ? renderCategoryIcon(customCat.icon, '', 18)
                            : getCategoryIcon(item.category)}
                        </div>
                        
                        {/* Tag Badge */}
                        {tagData && (
                          <div 
                            className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${tagData.color} text-white shadow-sm border-2 border-gray-50 dark:border-gray-800`} 
                            title={tagData.name}
                          >
                            <tagData.icon size={10} />
                          </div>
                        )}
                        
                        {/* Pending Badge */}
                        {(item.isPaid === false || (item.type === TransactionType.CREDIT_CARD_EXPENSE && item.invoiceMonth && creditCard && !creditCard.paidInvoices?.[item.invoiceMonth])) && (
                          <div 
                            className="absolute -top-1 -left-1 w-5 h-5 rounded-full flex items-center justify-center bg-orange-500 text-white shadow-sm border-2 border-gray-50 dark:border-gray-800" 
                            title="Pendente"
                          >
                            <Clock size={10} />
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm">
                          {item.description}
                        </p>
                        <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5 flex items-center gap-1 flex-wrap">
                          {item.category}
                          {account && !creditCard && (
                            <>
                              <span className="opacity-50">•</span>
                              <span style={{ color: account.color }} className="font-medium opacity-90">{account.name}</span>
                            </>
                          )}
                          {creditCard && (
                            <>
                              <span className="opacity-50">•</span>
                              <span className="font-medium opacity-90 text-purple-600 dark:text-purple-400">{creditCard.description}</span>
                            </>
                          )}
                          {item.notes && (
                            <>
                              <span className="opacity-50">•</span>
                              <div className="flex items-center gap-1 text-text-secondary dark:text-text-secondary-dark" title="Ver nota">
                                 <FileText size={10} />
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end gap-1">
                      <p className={`font-bold text-sm ${
                        isIncome ? 'text-green-600 dark:text-green-400' : 
                        isExpense ? 'text-red-600 dark:text-red-400' :
                        'text-blue-600 dark:text-blue-400'
                      }`}>
                        {isExpense ? '-' : '+'}
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.amount)}
                      </p>
                    </div>

                    {/* Hover Actions */}
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-800 p-1 rounded-lg shadow-sm z-10">
                       <button 
                         onClick={(e) => { e.stopPropagation(); onEditTransaction(item); }}
                         className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-blue-500"
                         title="Editar"
                       >
                         <Edit2 size={14} />
                       </button>
                       <button 
                         onClick={(e) => { e.stopPropagation(); onDeleteTransaction(item.id); }}
                         className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-red-500"
                         title="Excluir"
                       >
                         <Trash2 size={14} />
                       </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedTransaction(null)}
        >
          <div 
            className="bg-white dark:bg-[#1e1e24] w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header / Main Info */}
            <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-800 relative">
               <button 
                 onClick={() => setSelectedTransaction(null)}
                 className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 transition-colors"
               >
                 <X size={20} />
               </button>

               <div className="flex flex-col items-center text-center mt-2">
                  {(() => {
                    const selectedCustomCat = customCategories.find(c => c.name === selectedTransaction.category);
                    return (
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${selectedCustomCat?.color ? '' : `${getCategoryColor(selectedTransaction.category)} bg-opacity-20`}`}
                        style={selectedCustomCat?.color ? { backgroundColor: `${selectedCustomCat.color}33`, color: selectedCustomCat.color } : undefined}
                      >
                        {selectedCustomCat?.icon
                          ? renderCategoryIcon(selectedCustomCat.icon, '', 24)
                          : renderCategoryIcon(getCategoryIconName(selectedTransaction.category), '', 24)}
                      </div>
                    );
                  })()}
                  
                  <h2 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-1">
                    {selectedTransaction.description}
                  </h2>
                  <p className={`text-3xl font-bold ${
                    (selectedTransaction.type === TransactionType.EXPENSE || selectedTransaction.type === TransactionType.CREDIT_CARD_EXPENSE) ? 'text-red-600 dark:text-red-400' : 
                    selectedTransaction.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'
                  }`}>
                     {(selectedTransaction.type === TransactionType.EXPENSE || selectedTransaction.type === TransactionType.CREDIT_CARD_EXPENSE) ? '- ' : '+ '}
                     {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedTransaction.amount)}
                  </p>
               </div>
            </div>

            {/* Details List */}
            <div className="p-6 space-y-4">
               {/* Date */}
               <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                    <Calendar size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Data</p>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">
                      {formatDateDetail(selectedTransaction.date)}
                    </p>
                  </div>
               </div>

               {/* Account / Credit Card */}
               <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                    <CreditCard size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      {selectedTransaction.type === TransactionType.CREDIT_CARD_EXPENSE ? 'Cartão de Crédito' : 'Conta'}
                    </p>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">
                      {selectedTransaction.type === TransactionType.CREDIT_CARD_EXPENSE 
                        ? getCreditCard(selectedTransaction.creditCardId)?.description || 'Cartão desconhecido'
                        : getAccount(selectedTransaction.accountId)?.name || 'Conta desconhecida'}
                    </p>
                  </div>
               </div>

               {/* Invoice Month */}
               {selectedTransaction.type === TransactionType.CREDIT_CARD_EXPENSE && selectedTransaction.invoiceMonth && (
                 <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                      <Calendar size={16} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Fatura</p>
                      <p className="font-medium text-text-primary dark:text-text-primary-dark capitalize">
                        {selectedTransaction.invoiceMonth}
                      </p>
                    </div>
                 </div>
               )}

               {/* Tag */}
               {selectedTransaction.tag && (
                 <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                      <Tag size={16} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Tag</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {(() => {
                          const tagData = AVAILABLE_TAGS.find(t => t.name === selectedTransaction.tag);
                          return tagData ? (
                            <>
                              <div className={`w-4 h-4 rounded-full flex items-center justify-center ${tagData.color} text-white`}>
                                <tagData.icon size={10} />
                              </div>
                              <p className="font-medium text-text-primary dark:text-text-primary-dark">{selectedTransaction.tag}</p>
                            </>
                          ) : (
                            <p className="font-medium text-text-primary dark:text-text-primary-dark">{selectedTransaction.tag}</p>
                          );
                        })()}
                      </div>
                    </div>
                 </div>
               )}

               {/* Notes Section - Prominently displayed */}
               {selectedTransaction.notes && (
                  <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-2xl border border-yellow-100 dark:border-yellow-900/30">
                      <h4 className="text-xs font-bold text-yellow-600 dark:text-yellow-500 uppercase mb-2 flex items-center gap-2">
                        <FileText size={14}/> Notas
                      </h4>
                      <p className="text-text-primary dark:text-text-primary-dark text-sm leading-relaxed whitespace-pre-wrap">
                        {selectedTransaction.notes}
                      </p>
                  </div>
               )}
            </div>

            <div className="p-4 pt-0 flex gap-3">
               <button 
                 onClick={() => {
                   onEditTransaction(selectedTransaction);
                   setSelectedTransaction(null);
                 }}
                 className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-white/5 text-primary font-medium hover:bg-gray-200 dark:hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
               >
                 <Edit2 size={18} /> Editar
               </button>
               <button 
                 onClick={() => {
                   setDeleteTransactionId(selectedTransaction.id);
                 }}
                 className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-white/5 text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center justify-center gap-2"
               >
                 <Trash2 size={18} /> Excluir
               </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTransactionId}
        onOpenChange={(open) => !open && setDeleteTransactionId(null)}
        title="Excluir Transação"
        description="Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita."
        onConfirm={confirmDeleteTransaction}
      />
    </>
  );
};

export default TransactionList;
