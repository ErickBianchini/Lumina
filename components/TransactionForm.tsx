
import React, { useState, useEffect } from 'react';
import {
TransactionType, Transaction } from '../types';
import {
useTransactions } from '../hooks/useTransactions';
import {
useAccounts } from '../context/AccountContext';
import {
useCreditCards } from '../context/CreditCardContext';
import {
useCategoryContext } from '../context/CategoryContext';
import {
useToast } from '../context/ToastContext';
import {

  X, Check, CheckCircle, ChevronLeft, ArrowLeft, Plus, Tag as TagIcon, Calendar, FileText, Search, Wallet2, RefreshCw, Copy, Trash2, AlignLeft, Grid, CreditCard, Wallet, MessageSquare
} from 'lucide-react';
import {
format, parseISO, isSameMonth, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isToday, subMonths, addMonths } from 'date-fns';
import {
ptBR } from 'date-fns/locale';
import {
useNavigate, useLocation } from 'react-router-dom';
import {
getCategoryColor, renderCategoryIcon, getCategoryIconName, AVAILABLE_TAGS, getCurrentInvoiceMonth, formatCurrencyInput } from '../utils/transactionUtils';
import {
getBankIcon, AccountAvatar } from './transaction/BankIcons';
import {
getBrandIcon } from './credit-card/BrandIcons';

interface TransactionFormProps {
  type: TransactionType;
  editTransaction?: Transaction;
  initialDate?: string;
}

const generateInvoiceMonths = () => {
  const months = [];
  const today = new Date();
  for (let i = -2; i <= 6; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    months.push(format(d, 'yyyy-MM'));
  }
  return months;
};

const TransactionForm: React.FC<TransactionFormProps> = ({ type, editTransaction, initialDate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleAddTransaction, handleEditTransaction, setTransactionType } = useTransactions();
  const { accounts, updateAccountBalance } = useAccounts();
  const { creditCards, updateCreditCardValue } = useCreditCards();
  const { customCategories } = useCategoryContext();
  const { showToast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState(type === TransactionType.CREDIT_CARD_EXPENSE ? 'Cartão' : '');
  const [notes, setNotes] = useState('');
  const [accountId, setAccountId] = useState('');
  const [creditCardId, setCreditCardId] = useState('');
  const [invoiceMonth, setInvoiceMonth] = useState('');
  const [date, setDate] = useState(initialDate || format(new Date(), 'yyyy-MM-dd'));
  const [currentType, setCurrentType] = useState<TransactionType>(type);
  const [recurrence, setRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly' | 'installments'>('none');
  const [recurrenceCount, setRecurrenceCount] = useState<number>(2);
  const [tempRecurrence, setTempRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly' | 'installments'>('none');
  const [tempRecurrenceCount, setTempRecurrenceCount] = useState<number>(2);
  const [isPaid, setIsPaid] = useState(editTransaction ? (editTransaction.isPaid ?? true) : true);
  
  // State for Pickers
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showRecurrencePicker, setShowRecurrencePicker] = useState(false);
  const [showPeriodPicker, setShowPeriodPicker] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [accountSearch, setAccountSearch] = useState('');
  const [showInvoicePicker, setShowInvoicePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showInstallmentPicker, setShowInstallmentPicker] = useState(false);
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());

  const invoiceMonths = generateInvoiceMonths();

  useEffect(() => {
    if (editTransaction) {
      setAmount(editTransaction.amount.toString());
      setDescription(editTransaction.description);
      setCategory(editTransaction.category);
      setTag(editTransaction.tag || '');
      setNotes(editTransaction.notes || '');
      setDate(editTransaction.date);
      setCurrentType(editTransaction.type);
      setRecurrence(editTransaction.recurrence || 'none');
      setAccountId(editTransaction.accountId || (accounts.length > 0 ? accounts[0].id : ''));
      setCreditCardId(editTransaction.creditCardId || (creditCards.length > 0 ? creditCards[0].id : ''));
      setInvoiceMonth(editTransaction.invoiceMonth || format(new Date(), 'yyyy-MM'));
    } else {
      if (accounts.length > 0) setAccountId(accounts[0].id);
      if (creditCards.length > 0) {
        const cardMatch = location.pathname.match(/^\/cards\/([^/]+)/);
        const routeCardId = cardMatch?.[1];
        const foundRouteCard = routeCardId ? creditCards.find(c => c.id === routeCardId) : undefined;
        setCreditCardId(foundRouteCard ? foundRouteCard.id : creditCards[0].id);
      }
    }
  }, [editTransaction, accounts, creditCards, location.pathname]);

  useEffect(() => {
    if (!editTransaction && currentType === TransactionType.CREDIT_CARD_EXPENSE && creditCardId) {
      const searchParams = new URLSearchParams(location.search);
      const monthFromUrl = searchParams.get('month');
      const cardMatch = location.pathname.match(/^\/cards\/([^/]+)/);
      if (cardMatch?.[1] === creditCardId && monthFromUrl) {
        setInvoiceMonth(monthFromUrl);
        return;
      }
      const card = creditCards.find(c => c.id === creditCardId);
      if (card) {
        setInvoiceMonth(getCurrentInvoiceMonth(card.closingDay));
      }
    } else if (!editTransaction && !invoiceMonth) {
      setInvoiceMonth(format(new Date(), 'yyyy-MM'));
    }
  }, [creditCardId, currentType, creditCards, editTransaction, location.pathname, location.search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !category) return;
    if (currentType !== TransactionType.CREDIT_CARD_EXPENSE && !accountId) return;
    if (currentType === TransactionType.CREDIT_CARD_EXPENSE && !creditCardId) return;

    const numAmount = parseFloat(amount.replace(',', '.'));
    
    let finalAmount = numAmount;
    let finalRecurrence = recurrence;

    if (recurrence === 'installments' && recurrenceCount > 1) {
      finalAmount = numAmount / recurrenceCount;
      finalRecurrence = 'monthly';
    }

    const transactionData: Omit<Transaction, 'id'> = {
      amount: finalAmount,
      description,
      category,
      tag,
      notes,
      date,
      type: currentType,
      accountId: currentType === TransactionType.CREDIT_CARD_EXPENSE ? undefined : accountId,
      creditCardId: currentType === TransactionType.CREDIT_CARD_EXPENSE ? creditCardId : undefined,
      invoiceMonth: currentType === TransactionType.CREDIT_CARD_EXPENSE ? invoiceMonth : undefined,
      recurrence: finalRecurrence,
      recurrenceCount,
      isPaid
    };

    try {
      if (editTransaction) {
        // Reverse old impact
        const wasPaid = editTransaction.isPaid !== false;
        if (wasPaid) {
          if (editTransaction.type === TransactionType.CREDIT_CARD_EXPENSE && editTransaction.creditCardId) {
            updateCreditCardValue(editTransaction.creditCardId, -editTransaction.amount);
          } else if (editTransaction.accountId) {
            const oldAmount = editTransaction.type === TransactionType.INCOME 
              ? -editTransaction.amount 
              : editTransaction.amount; 
            
            updateAccountBalance(editTransaction.accountId, oldAmount);
          }
        }

        // Apply new impact
        if (isPaid) {
          if (currentType === TransactionType.CREDIT_CARD_EXPENSE) {
            updateCreditCardValue(creditCardId, finalAmount);
          } else {
            const newAmount = currentType === TransactionType.INCOME 
              ? finalAmount 
              : -finalAmount; 
            
            updateAccountBalance(accountId, newAmount);
          }
        }

        await handleEditTransaction({ ...transactionData, id: editTransaction.id });
        showToast('Movimentação atualizada!', 'success');
      } else {
        // Apply new impact
        if (isPaid) {
          if (currentType === TransactionType.CREDIT_CARD_EXPENSE) {
            updateCreditCardValue(creditCardId, finalAmount);
          } else {
            const impactAmount = currentType === TransactionType.INCOME 
              ? finalAmount 
              : -finalAmount; 
      
            updateAccountBalance(accountId, impactAmount);
          }
        }
        await handleAddTransaction(transactionData);
        showToast('Nova movimentação adicionada!', 'success');
      }

      if (currentType === TransactionType.CREDIT_CARD_EXPENSE && !location.pathname.startsWith('/cards/')) {
        navigate(`/cards/${creditCardId}?month=${invoiceMonth}`);
      }
    } catch (err) {
      console.error('Error saving transaction:', err);
      showToast('Erro ao salvar movimentação. Tente novamente.', 'error');
    }
  };

  const filteredCategories = customCategories.filter(cat => {
    const matchesType = currentType === TransactionType.INCOME ? cat.type === 'income' : cat.type === 'expense';
    const matchesSearch = cat.name.toLowerCase().includes(categorySearch.toLowerCase());
    return matchesType && matchesSearch;
  });

  const filteredTags = AVAILABLE_TAGS.filter(t => t.name.toLowerCase().includes(tagSearch.toLowerCase()));

  const selectedCategoryObj = customCategories.find(c => c.name === category);
  const selectedTagObj = AVAILABLE_TAGS.find(t => t.name === tag);

  const getAmountColor = () => {
    if (currentType === TransactionType.INCOME) return 'text-emerald-500';
    if (currentType === TransactionType.EXPENSE) return 'text-red-500';
    return 'text-blue-500';
  };



  const getSubmitColor = () => {
    if (currentType === TransactionType.INCOME) return 'bg-emerald-500';
    if (currentType === TransactionType.EXPENSE) return 'bg-red-500';
    return 'bg-blue-500';
  };

  return (
    <div className={`fixed inset-0 z-50 bg-background dark:bg-background-dark flex flex-col animate-in slide-in-from-bottom duration-300`}>
      {/* Header */}
      <div className="px-5 py-4 flex justify-between items-center text-text-primary dark:text-text-primary-dark shrink-0">
        <button 
          onClick={() => setTransactionType(null)}
          className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <X size={24} />
        </button>
        <h2 className="text-lg font-semibold tracking-wide">
          {editTransaction ? 'Editar Movimentação' : 'Nova Movimentação'}
        </h2>
        <div className="w-10" />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col px-6 overflow-y-auto w-full max-w-2xl mx-auto pb-safe">
        
        {/* Tabs */}
        {!editTransaction && currentType !== TransactionType.CREDIT_CARD_EXPENSE && (
          <div className="flex p-1.5 bg-gray-200/50 dark:bg-gray-800 rounded-xl mb-8 mt-4 mx-auto w-full">
            <button
              type="button"
              onClick={() => setCurrentType(TransactionType.EXPENSE)}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${currentType === TransactionType.EXPENSE ? 'bg-white dark:bg-gray-700 dark:text-text-primary-dark text-gray-800 shadow-sm' : 'text-gray-500 dark:text-text-secondary-dark hover:text-gray-700 dark:hover:text-text-secondary dark:text-gray-300'}`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => setCurrentType(TransactionType.INCOME)}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${currentType === TransactionType.INCOME ? 'bg-white dark:bg-gray-700 dark:text-emerald-400 text-emerald-600 shadow-sm' : 'text-gray-500 dark:text-text-secondary-dark hover:text-gray-700 dark:hover:text-text-secondary dark:text-gray-300'}`}
            >
              Receita
            </button>
            <button
              type="button"
              onClick={() => setCurrentType(TransactionType.TRANSFER)}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${currentType === TransactionType.TRANSFER ? 'bg-white dark:bg-gray-700 dark:text-text-primary-dark text-gray-800 shadow-sm' : 'text-gray-500 dark:text-text-secondary-dark hover:text-gray-700 dark:hover:text-text-secondary dark:text-gray-300'}`}
            >
              Transferência
            </button>
          </div>
        )}

        {/* Amount Section */}
        <div className={`mt-2 mb-10 flex flex-col items-center justify-center ${currentType === TransactionType.CREDIT_CARD_EXPENSE || editTransaction ? 'mt-8' : ''}`}>
          <p className="text-gray-500 dark:text-text-secondary-dark text-sm mb-3">
             Valor da {currentType === TransactionType.INCOME ? 'Receita' : currentType === TransactionType.EXPENSE ? 'Despesa' : 'Transferência'}
          </p>
          <div className="flex items-center justify-center w-full">
            <span className={`text-2xl sm:text-3xl font-bold mr-2.5 ${getAmountColor()}`}>R$</span>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(formatCurrencyInput(e.target.value))}
              placeholder="0,00"
              className={`w-full max-w-[200px] bg-transparent text-4xl sm:text-5xl font-bold ${amount ? getAmountColor() : 'text-gray-400 dark:text-text-secondary-dark/60'} focus:outline-none placeholder-gray-400 dark:placeholder-text-secondary-dark/60 text-center transition-colors duration-300`}
            />
          </div>
        </div>

        {/* Form Fields - Line Based Design */}
        <div className="flex flex-col space-y-6">
          
          {/* Description */}
          <div className="pb-3 border-b border-gray-200 dark:border-gray-800">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <AlignLeft size={14} /> Descrição</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Mercado, Salário..."
              className="w-full bg-transparent text-text-primary dark:text-text-primary-dark text-lg focus:outline-none placeholder-gray-400 dark:placeholder-text-secondary-dark"
            />
          </div>

          {/* Category */}
          <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <Grid size={14} /> Categoria</label>
            <button
              type="button"
              onClick={() => setShowCategoryPicker(true)}
              className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
            >
              {category ? (
                <div className="flex items-center gap-3">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${selectedCategoryObj?.color ? '' : getCategoryColor(category)}`}
                    style={selectedCategoryObj?.color ? { backgroundColor: `${selectedCategoryObj.color}33`, color: selectedCategoryObj.color } : {}}
                  >
                    {selectedCategoryObj?.icon 
                      ? renderCategoryIcon(selectedCategoryObj.icon, "", 16) 
                      : renderCategoryIcon(getCategoryIconName(category), "", 16)
                    }
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">{category}</span>
                </div>
              ) : (
                <span className="text-gray-400 dark:text-text-secondary-dark text-lg sm:text-xl">Selecionar categoria</span>
              )}
              <ChevronLeft size={20} className="rotate-180 text-gray-400" />
            </button>
          </div>

          {/* Account/Card */}
          <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5">
              {currentType === TransactionType.CREDIT_CARD_EXPENSE ? <><CreditCard size={14} /> Cartão de Crédito</> : <><Wallet size={14} /> Conta</>}
            </label>
            <button
              type="button"
              onClick={() => setShowAccountPicker(true)}
              className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
            >
              {(() => {
                const isCard = currentType === TransactionType.CREDIT_CARD_EXPENSE;
                const id = isCard ? creditCardId : accountId;
                const list = isCard ? creditCards : accounts;
                const selected = list.find(item => item.id === id);
                if (selected) {
                  return <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">{'name' in selected ? selected.name : selected.description}</span>;
                }
                return <span className="text-gray-400 dark:text-text-secondary-dark text-lg sm:text-xl">Selecionar {isCard ? 'cartão' : 'conta'}</span>;
              })()}
              <ChevronLeft size={20} className="rotate-180 text-gray-400 absolute right-0" />
            </button>
          </div>

          {/* Date */}
          <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <Calendar size={14} /> Data</label>
            <button
              type="button"
              onClick={() => {
                setCurrentMonthDate(parseISO(date));
                setShowDatePicker(true);
              }}
              className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
            >
              <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">
                {format(parseISO(date), 'dd/MM/yyyy')}
              </span>
              <Calendar size={20} className="text-gray-400 absolute right-0" />
            </button>
          </div>

          {/* Invoice */}
          {currentType === TransactionType.CREDIT_CARD_EXPENSE && (
            <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
              <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <FileText size={14} /> Fatura</label>
              <button
                type="button"
                onClick={() => setShowInvoicePicker(true)}
                className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
              >
                {invoiceMonth ? (
                  <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">
                    {format(parseISO(`${invoiceMonth}-01`), 'MMMM yyyy', { locale: ptBR })}
                  </span>
                ) : (
                  <span className="text-gray-400 dark:text-text-secondary-dark text-lg sm:text-xl">Selecionar mês</span>
                )}
                <ChevronLeft size={20} className="rotate-180 text-gray-400 absolute right-0" />
              </button>
            </div>
          )}

          {/* Tag */}
          <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <TagIcon size={14} /> Tag</label>
            <button
              type="button"
              onClick={() => setShowTagPicker(true)}
              className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
            >
              {tag && selectedTagObj ? (
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${selectedTagObj.color} text-white`}>
                    <selectedTagObj.icon className="w-4 h-4" />
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">{tag}</span>
                </div>
              ) : tag ? (
                <span className="text-text-primary dark:text-text-primary-dark text-lg sm:text-xl truncate">{tag}</span>
              ) : (
                <span className="text-gray-400 dark:text-text-secondary-dark text-lg sm:text-xl">Opcional</span>
              )}
              <ChevronLeft size={20} className="rotate-180 text-gray-400 absolute right-0" />
            </button>
          </div>

          {/* Recurrence (Only for new transactions) */}
          {!editTransaction && currentType !== TransactionType.CREDIT_CARD_EXPENSE && (
            <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
              <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <RefreshCw size={14} /> Repetir</label>
              <button
                type="button"
                onClick={() => {
                  setTempRecurrence(recurrence === 'none' ? 'monthly' : recurrence);
                  setTempRecurrenceCount(recurrenceCount);
                  setShowRecurrencePicker(true);
                }}
                className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
              >
                <span className={`text-lg sm:text-xl ${recurrence === 'none' ? 'text-gray-400 dark:text-text-secondary-dark' : 'text-text-primary dark:text-text-primary-dark'}`}>
                  {recurrence === 'none' 
                    ? 'Não repetir' 
                    : `${recurrenceCount} vezes (${recurrence === 'daily' ? 'Diário' : recurrence === 'weekly' ? 'Semanal' : 'Mensal'})`}
                </span>
                <ChevronLeft size={20} className="rotate-180 text-gray-400 absolute right-0" />
              </button>
            </div>
          )}

          {!editTransaction && currentType === TransactionType.CREDIT_CARD_EXPENSE && (
            <div className="pb-3 border-b border-gray-200 dark:border-gray-800 relative">
              <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <Copy size={14} /> Parcelado</label>
              <button
                type="button"
                onClick={() => {
                  setShowInstallmentPicker(true);
                }}
                className="w-full bg-transparent text-left flex items-center justify-between focus:outline-none"
              >
                <span className={`text-lg sm:text-xl ${recurrence === 'installments' ? 'text-text-primary dark:text-text-primary-dark' : 'text-gray-400 dark:text-text-secondary-dark'}`}>
                  {recurrence === 'installments' 
                    ? `${recurrenceCount}x de ${Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(parseFloat(amount.replace(',', '.') || '0') / recurrenceCount)}` 
                    : 'Não parcelar'}
                </span>
                <ChevronLeft size={20} className="rotate-180 text-gray-400 absolute right-0" />
              </button>
            </div>
          )}

          {/* Is Paid Toggle */}
          {currentType !== TransactionType.CREDIT_CARD_EXPENSE && (
            <div className="py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-4 text-gray-500 dark:text-text-secondary-dark">
                <CheckCircle size={24} className={isPaid ? 'text-text-primary dark:text-text-primary-dark' : ''} />
                <span className={`text-lg sm:text-xl ${isPaid ? 'text-text-primary dark:text-text-primary-dark' : ''}`}>
                  {isPaid 
                    ? (currentType === TransactionType.INCOME ? 'Recebido' : 'Pago') 
                    : (currentType === TransactionType.INCOME ? 'Não recebido' : 'Não pago')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPaid(!isPaid)}
                className={`w-14 h-7 flex-shrink-0 rounded-full relative transition-colors focus:outline-none ${
                  isPaid ? getSubmitColor() : 'bg-gray-300 dark:bg-gray-700'
                }`}
              >
                <div 
                  className={`absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform shadow-sm ${
                    isPaid ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Notes (Optional) */}
          <div className="pb-2 border-b border-gray-200 dark:border-gray-800">
            <label className="text-xs font-semibold text-gray-500 dark:text-text-secondary-dark tracking-wider mb-2 uppercase flex items-center gap-1.5"> <MessageSquare size={14} /> Observação</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Adicione detalhes (opcional)..."
              className="w-full bg-transparent text-text-primary dark:text-text-primary-dark text-lg focus:outline-none placeholder-gray-400 dark:placeholder-text-secondary-dark"
            />
          </div>

        </div>

        <div className="mt-8 pt-4 pb-8">
          <button 
            type="submit"
            disabled={!amount || !description || !category}
            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all disabled:opacity-50 disabled:shadow-none ${getSubmitColor()}`}
          >
            {editTransaction ? 'Salvar Alterações' : 'Adicionar Transação'}
          </button>
        </div>
      </form>

      {/* Recurrence Picker Bottom Sheet */}
      {showRecurrencePicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowRecurrencePicker(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <h2 className="text-lg font-medium text-text-primary dark:text-white mb-6 flex items-center gap-2"> 
                <RefreshCw size={20} className="text-gray-400 shrink-0" /> 
                Como sua transação se repete?
              </h2>
              
              <div className="flex flex-col">
                {/* Quantidade */}
                <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-4 text-text-secondary dark:text-gray-300">
                    <Copy size={20} className="shrink-0" />
                    <span className="text-base">Quantidade</span>
                  </div>
                  <div className="flex items-center gap-4 text-text-primary dark:text-white">
                    <button type="button" onClick={() => setTempRecurrenceCount(Math.max(2, tempRecurrenceCount - 1))} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors">
                      <ChevronLeft size={20} className="-rotate-90 text-gray-400" />
                    </button>
                    <span className="w-8 text-center text-lg">{tempRecurrenceCount}</span>
                    <button type="button" onClick={() => setTempRecurrenceCount(tempRecurrenceCount + 1)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors">
                      <ChevronLeft size={20} className="rotate-90 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Período */}
                <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-4 text-text-secondary dark:text-gray-300">
                    <RefreshCw size={20} className="shrink-0" />
                    <span className="text-base">Período</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setShowPeriodPicker(true)}
                    className="flex items-center gap-2 text-text-primary dark:text-white p-2 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <span className="text-lg font-medium">
                       {tempRecurrence === 'daily' ? 'Diário' : tempRecurrence === 'weekly' ? 'Semanal' : tempRecurrence === 'monthly' ? 'Mensal' : 'Nenhum'}
                    </span>
                    <ChevronLeft size={20} className="rotate-180 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="mt-8 mb-2 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRecurrence(tempRecurrence);
                    setRecurrenceCount(tempRecurrenceCount);
                    setShowRecurrencePicker(false);
                  }}
                  className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${getSubmitColor()}`}
                >
                  CONCLUÍDO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Installment Picker Bottom Sheet */}
      {showInstallmentPicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowInstallmentPicker(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 flex flex-col h-full">
              <h2 className="text-lg font-medium text-text-primary dark:text-white mb-4 flex items-center gap-2"> 
                <Copy size={20} className="text-gray-400 shrink-0" /> 
                Em quantas vezes?
              </h2>
              
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-1">
                   {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
                     const val = parseFloat(amount.replace(',', '.') || '0') / n;
                     return (
                       <button
                         key={n}
                         onClick={() => {
                           setRecurrence('installments');
                           setRecurrenceCount(n);
                         }}
                         className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                       >
                         <span className="text-lg text-text-primary dark:text-white">{n}x de {Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)}</span>
                         <div className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${recurrenceCount === n && recurrence === 'installments' ? 'bg-primary border-transparent' : 'bg-transparent border border-gray-400'}`}>
                           {recurrenceCount === n && recurrence === 'installments' && <Check size={16} className="text-white" />}
                         </div>
                       </button>
                     );
                   })}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowInstallmentPicker(false)}
                  className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${getSubmitColor()}`}
                >
                  CONCLUÍDO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Period Picker Bottom Sheet */}
      {showPeriodPicker && (
        <div className="absolute inset-0 z-[70] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowPeriodPicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[50vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2"><Calendar size={20} className="text-gray-400" /> Selecionar Período</h2>
              <button 
                onClick={() => setShowPeriodPicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-safe">
               {[
                 { id: 'daily', label: 'Diário' },
                 { id: 'weekly', label: 'Semanal' },
                 { id: 'monthly', label: 'Mensal' }
               ].map(period => (
                 <button
                   key={period.id}
                   type="button"
                   onClick={() => {
                     setTempRecurrence(period.id as any);
                     setShowPeriodPicker(false);
                   }}
                   className="w-full flex items-center justify-between p-4 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800"
                 >
                   <span className="text-base font-medium text-text-primary dark:text-text-primary-dark">{period.label}</span>
                   {tempRecurrence === period.id && <Check className="w-5 h-5 text-primary" />}
                 </button>
               ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Picker Bottom Sheet */}
      {showCategoryPicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowCategoryPicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2"><Grid size={20} className="text-gray-400" /> Selecionar Categoria</h2>
              <button 
                onClick={() => setShowCategoryPicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Buscar categoria..." 
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-10 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setCategory(cat.name);
                    setShowCategoryPicker(false);
                  }}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${!cat.color ? getCategoryColor(cat.name) : ''}`}
                      style={cat.color ? { backgroundColor: `${cat.color}33`, color: cat.color } : {}}
                    >
                      {cat.icon 
                        ? renderCategoryIcon(cat.icon, "", 20) 
                        : renderCategoryIcon(getCategoryIconName(cat.name), "", 20)
                      }
                    </div>
                    <span className="text-base font-medium text-text-primary dark:text-text-primary-dark">
                      {cat.name}
                    </span>
                  </div>
                  {category === cat.name && <Check className="w-5 h-5 text-primary" />}
                </button>
              ))}

              <button
                onClick={() => navigate('/categories')}
                className="w-full flex items-center gap-4 p-3 mt-4 text-primary font-medium hover:bg-primary/5 rounded-2xl transition-colors"
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10">
                  <Plus size={20} />
                </div>
                <span>Gerenciar categorias</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tag Picker Bottom Sheet */}
      {showTagPicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowTagPicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2"><TagIcon size={20} className="text-gray-400" /> Selecionar Tag</h2>
              <button 
                onClick={() => setShowTagPicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Buscar tag..." 
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-10 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <button
                  onClick={() => {
                    setTag('');
                    setShowTagPicker(false);
                  }}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800 mb-2"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-500">
                      <TagIcon size={20} />
                    </div>
                    <span className="text-base font-medium text-text-primary dark:text-text-primary-dark">
                      Nenhuma Tag
                    </span>
                  </div>
                  {tag === '' && <Check className="w-5 h-5 text-primary" />}
              </button>

              {filteredTags.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTag(t.name);
                    setShowTagPicker(false);
                  }}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${t.color} text-white shadow-sm`}
                    >
                      <t.icon className="w-5 h-5" />
                    </div>
                    <span className="text-base font-medium text-text-primary dark:text-text-primary-dark">
                      {t.name}
                    </span>
                  </div>
                  {tag === t.name && <Check className="w-5 h-5 text-primary" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Account Picker Bottom Sheet */}
      {showAccountPicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowAccountPicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2">{currentType === TransactionType.CREDIT_CARD_EXPENSE ? <CreditCard size={20} className="text-gray-400" /> : <Wallet size={20} className="text-gray-400" />} Selecionar {currentType === TransactionType.CREDIT_CARD_EXPENSE ? 'Cartão' : 'Conta'}</h2>
              <button 
                onClick={() => setShowAccountPicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder={`Buscar ${currentType === TransactionType.CREDIT_CARD_EXPENSE ? 'cartão' : 'conta'}...`}
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl py-3 pl-10 pr-4 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {(currentType === TransactionType.CREDIT_CARD_EXPENSE ? creditCards : accounts)
                .filter(item => {
                   const name = 'name' in item ? item.name : item.description;
                   return name.toLowerCase().includes(accountSearch.toLowerCase());
                })
                .map(item => {
                const isSelected = currentType === TransactionType.CREDIT_CARD_EXPENSE ? creditCardId === item.id : accountId === item.id;
                const name = 'name' in item ? item.name : item.description;
                const isCard = 'brand' in item;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (currentType === TransactionType.CREDIT_CARD_EXPENSE) setCreditCardId(item.id);
                      else setAccountId(item.id);
                      setShowAccountPicker(false);
                      setAccountSearch('');
                    }}
                    className="w-full flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800"
                  >
                    <div className="flex items-center gap-4">
                      {isCard ? (
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center p-1">
                           {getBrandIcon((item as any).brand)}
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                          <AccountAvatar account={item as any} size={40} shape="circulo" />
                        </div>
                      )}
                      <span className="text-base font-medium text-text-primary dark:text-text-primary-dark">
                        {name}
                      </span>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Picker Bottom Sheet */}
      {showInvoicePicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowInvoicePicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2"><FileText size={20} className="text-gray-400" /> Selecionar Fatura</h2>
              <button 
                onClick={() => setShowInvoicePicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {invoiceMonths.map(month => {
                const isSelected = invoiceMonth === month;
                const d = parseISO(`${month}-01`);
                return (
                  <button
                    key={month}
                    onClick={() => {
                      setInvoiceMonth(month);
                      setShowInvoicePicker(false);
                    }}
                    className="w-full flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-colors border border-gray-100 dark:border-gray-800"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-base font-medium text-text-primary dark:text-text-primary-dark capitalize">
                        {format(d, 'MMMM yyyy', { locale: ptBR })}
                      </span>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Date Picker Bottom Sheet */}
      {showDatePicker && (
        <div className="absolute inset-0 z-[60] bg-black/50 flex flex-col justify-end animate-in fade-in duration-200" onClick={() => setShowDatePicker(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-medium text-text-primary dark:text-text-primary-dark flex items-center gap-2"><Calendar size={20} className="text-gray-400" /> Selecionar Data</h2>
              <button 
                type="button"
                onClick={() => setShowDatePicker(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <button 
                  type="button"
                  onClick={() => setCurrentMonthDate(subMonths(currentMonthDate, 1))} 
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark">
                  <ChevronLeft size={24} />
                </button>
                <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark capitalize">
                  {format(currentMonthDate, 'MMMM yyyy', { locale: ptBR })}
                </h3>
                <button 
                  type="button"
                  onClick={() => setCurrentMonthDate(addMonths(currentMonthDate, 1))} 
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-text-secondary dark:text-text-secondary-dark">
                  <ChevronLeft size={24} className="rotate-180" />
                </button>
              </div>

              {/* Days of week */}
              <div className="grid grid-cols-7 mb-2">
                {[...Array(7)].map((_, i) => {
                  const d = addDays(startOfWeek(currentMonthDate, { weekStartsOn: 0 }), i);
                  return (
                    <div key={i} className="text-center font-medium text-xs text-text-secondary dark:text-text-secondary-dark py-2 uppercase">
                      {format(d, 'E', { locale: ptBR }).substring(0, 3)}
                    </div>
                  );
                })}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  const monthStart = startOfMonth(currentMonthDate);
                  const monthEnd = endOfMonth(monthStart);
                  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
                  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });
                  
                  const days = [];
                  let day = startDate;
                  
                  while (day <= endDate) {
                    const cloneDay = day;
                    const isSelected = format(day, 'yyyy-MM-dd') === date;
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isTodayDate = isToday(day);

                    days.push(
                      <button
                        key={day.toString()}
                        type="button"
                        onClick={() => {
                          setDate(format(cloneDay, 'yyyy-MM-dd'));
                          setShowDatePicker(false);
                        }}
                        className={`flex flex-col items-center justify-center py-2 h-12 rounded-xl transition-colors
                          ${!isCurrentMonth ? 'text-text-secondary dark:text-gray-300 dark:text-gray-600' : 'text-text-primary dark:text-text-primary-dark'}
                          ${isSelected ? 'bg-primary text-white font-bold' : 'hover:bg-gray-50 dark:hover:bg-white/5 font-medium'}
                          ${isTodayDate && !isSelected ? 'border border-primary text-primary' : ''}
                        `}
                      >
                        {format(day, 'd')}
                      </button>
                    );
                    day = addDays(day, 1);
                  }
                  return days;
                })()}
              </div>

              <div className="mt-6 flex justify-end">
                  <button 
                    type="button"
                    onClick={() => {
                      setDate(format(new Date(), 'yyyy-MM-dd'));
                      setShowDatePicker(false);
                    }}
                    className="text-primary font-medium p-2 hover:bg-primary/10 rounded-lg transition-colors"
                  >
                    Hoje
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TransactionForm;

