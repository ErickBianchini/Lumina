import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  CreditCard as CreditCardIcon,
  Tag,
  FileText,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  Building2,
  ShoppingBag
} from 'lucide-react';
import {
  format,
  parse,
  parseISO,
  addMonths,
  subMonths,
  isToday,
  isYesterday,
  compareDesc,
  getYear,
  getMonth,
  setYear,
  setMonth
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ConfirmDialog from '../ConfirmDialog';
import { useCreditCards } from '../../context/CreditCardContext';
import { useAccounts } from '../../context/AccountContext';
import { useTransactions } from '../../hooks/useTransactions';
import { useCategoryContext } from '../../context/CategoryContext';
import { Transaction, TransactionType } from '../../types';
import {
  getCurrentInvoiceMonth,
  getInvoiceTotal,
  getUsedLimit,
  getCategoryColor,
  getCategoryIcon,
  renderCategoryIcon,
  getCategoryIconName,
  AVAILABLE_TAGS
} from '../../utils/transactionUtils';
import { getBrandIcon, getCardGradient } from './BrandIcons';
import { AccountAvatar, BankLogo } from '../transaction/BankIcons';

const getBankAccent = (bankIdentifier?: string, cardName?: string) => {
  const str = `${bankIdentifier || ''} ${cardName || ''}`.toLowerCase().trim();

  if (str.includes('nubank') || str.includes('nu')) {
    return {
      bankId: 'nubank',
      barClass: 'bg-[#820AD1]',
      textClass: 'text-[#820AD1] dark:text-[#a855f7]',
      dotClass: 'bg-[#820AD1]'
    };
  }
  if (str.includes('inter')) {
    return {
      bankId: 'inter',
      barClass: 'bg-[#FF7A00]',
      textClass: 'text-[#FF7A00] dark:text-[#fb923c]',
      dotClass: 'bg-[#FF7A00]'
    };
  }
  if (str.includes('mercadopago') || str.includes('mercado pago')) {
    return {
      bankId: 'mercadopago',
      barClass: 'bg-[#009EE3]',
      textClass: 'text-[#009EE3] dark:text-[#38bdf8]',
      dotClass: 'bg-[#009EE3]'
    };
  }
  if (str.includes('itau') || str.includes('itaú')) {
    return {
      bankId: 'itau',
      barClass: 'bg-[#EC7000]',
      textClass: 'text-[#EC7000] dark:text-[#fb923c]',
      dotClass: 'bg-[#EC7000]'
    };
  }
  if (str.includes('bradesco')) {
    return {
      bankId: 'bradesco',
      barClass: 'bg-[#CC092F]',
      textClass: 'text-[#CC092F] dark:text-[#f87171]',
      dotClass: 'bg-[#CC092F]'
    };
  }
  if (str.includes('santander')) {
    return {
      bankId: 'santander',
      barClass: 'bg-[#EC0000]',
      textClass: 'text-[#EC0000] dark:text-[#f87171]',
      dotClass: 'bg-[#EC0000]'
    };
  }
  if (str.includes('c6')) {
    return {
      bankId: 'c6',
      barClass: 'bg-primary',
      textClass: 'text-primary',
      dotClass: 'bg-primary'
    };
  }
  if (str.includes('picpay')) {
    return {
      bankId: 'picpay',
      barClass: 'bg-[#11C76F]',
      textClass: 'text-[#11C76F] dark:text-[#34d399]',
      dotClass: 'bg-[#11C76F]'
    };
  }
  if (str.includes('caixa')) {
    return {
      bankId: 'caixa',
      barClass: 'bg-[#005CA9]',
      textClass: 'text-[#005CA9] dark:text-[#60a5fa]',
      dotClass: 'bg-[#005CA9]'
    };
  }
  if (str.includes('bancodobrasil') || str.includes('banco do brasil') || str.includes('bb')) {
    return {
      bankId: 'bancodobrasil',
      barClass: 'bg-[#0038A8]',
      textClass: 'text-[#0038A8] dark:text-[#60a5fa]',
      dotClass: 'bg-[#0038A8]'
    };
  }
  if (str.includes('pagbank') || str.includes('pagseguro')) {
    return {
      bankId: 'pagbank',
      barClass: 'bg-[#00A859]',
      textClass: 'text-[#00A859] dark:text-[#34d399]',
      dotClass: 'bg-[#00A859]'
    };
  }
  if (str.includes('cora')) {
    return {
      bankId: 'cora',
      barClass: 'bg-[#FE3C7B]',
      textClass: 'text-[#FE3C7B] dark:text-[#f472b6]',
      dotClass: 'bg-[#FE3C7B]'
    };
  }
  if (str.includes('neon')) {
    return {
      bankId: 'neon',
      barClass: 'bg-[#00D2ED]',
      textClass: 'text-[#00D2ED] dark:text-[#38bdf8]',
      dotClass: 'bg-[#00D2ED]'
    };
  }
  if (str.includes('btg')) {
    return {
      bankId: 'btg',
      barClass: 'bg-[#193B7A]',
      textClass: 'text-[#193B7A] dark:text-[#60a5fa]',
      dotClass: 'bg-[#193B7A]'
    };
  }
  if (str.includes('xp')) {
    return {
      bankId: 'xp',
      barClass: 'bg-primary',
      textClass: 'text-primary',
      dotClass: 'bg-primary'
    };
  }

  return {
    bankId: undefined,
    barClass: 'bg-primary',
    textClass: 'text-primary',
    dotClass: 'bg-primary'
  };
};

const getCardBrandLabel = (brand: string) => {
  const lower = (brand || '').toLowerCase();
  if (lower === 'mastercard') return 'Mastercard Gold';
  if (lower === 'visa') return 'Visa Platinum';
  if (lower === 'elo') return 'Elo Nanquim';
  if (lower === 'amex') return 'Amex Gold';
  if (!brand) return 'Cartão de crédito';
  return `${brand.charAt(0).toUpperCase() + brand.slice(1)} Gold`;
};

const CardInvoiceDetails: React.FC = () => {
  const navigate = useNavigate();
  const { cardId } = useParams<{ cardId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { creditCards, markInvoiceAsPaid } = useCreditCards();
  const { accounts, updateAccountBalance } = useAccounts();
  const {
    allTransactions,
    startEditTransaction,
    handleDeleteTransaction,
    setTransactionType
  } = useTransactions();
  const { customCategories } = useCategoryContext();

  const card = creditCards.find(c => c.id === cardId) || creditCards[0];
  const account = accounts.find(a => a.id === card?.accountId);

  const currentOpenInvoiceMonth = useMemo(
    () => getCurrentInvoiceMonth(card?.closingDay),
    [card?.closingDay]
  );

  const monthParam = searchParams.get('month');

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const initialMonth = monthParam || currentOpenInvoiceMonth;
    try {
      return parse(initialMonth, 'yyyy-MM', new Date());
    } catch {
      return new Date();
    }
  });

  useEffect(() => {
    if (monthParam) {
      try {
        setSelectedDate(parse(monthParam, 'yyyy-MM', new Date()));
      } catch {
        // ignore invalid month param
      }
    } else if (card) {
      try {
        const openMonth = getCurrentInvoiceMonth(card.closingDay);
        setSelectedDate(parse(openMonth, 'yyyy-MM', new Date()));
      } catch {
        // ignore
      }
    }
  }, [card?.id, monthParam]);

  const [isCardSelectorOpen, setIsCardSelectorOpen] = useState(false);
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [viewYear, setViewYear] = useState(getYear(selectedDate));
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [deleteTransactionId, setDeleteTransactionId] = useState<string | null>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const monthSelectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
        setIsCardSelectorOpen(false);
      }
      if (monthSelectorRef.current && !monthSelectorRef.current.contains(event.target as Node)) {
        setIsMonthPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!card) {
    return (
      <div className="min-h-screen bg-background dark:bg-background-dark flex flex-col justify-center items-center p-4 font-sans">
        <p className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-4">
          Cartão não encontrado
        </p>
        <button
          onClick={() => navigate('/cards')}
          className="bg-primary text-white px-6 py-2.5 rounded-xl font-medium shadow-sm hover:bg-primary-dark transition-colors"
        >
          Voltar para Cartões
        </button>
      </div>
    );
  }

  const selectedInvoiceMonth = format(selectedDate, 'yyyy-MM');

  const updateMonth = (newDate: Date) => {
    setSelectedDate(newDate);
    setSearchParams({ month: format(newDate, 'yyyy-MM') }, { replace: true });
  };

  const handlePreviousMonth = () => updateMonth(subMonths(selectedDate, 1));
  const handleNextMonth = () => updateMonth(addMonths(selectedDate, 1));

  const bankIdentifier = account?.photoUrl?.startsWith('bank:')
    ? account.photoUrl.replace('bank:', '')
    : account?.name;

  const accent = getBankAccent(bankIdentifier, card.description);
  const cardGradient = getCardGradient(bankIdentifier, card.description);

  const limitValue = parseFloat(card.limit.replace(/\./g, '').replace(',', '.')) || 0;
  const invoiceTotal = getInvoiceTotal(allTransactions, card.id, selectedInvoiceMonth);
  const usedLimitValue = getUsedLimit(allTransactions, card.id, card.paidInvoices);
  const availableLimitValue = Math.max(0, limitValue - usedLimitValue);
  const limitPercent = limitValue > 0 ? Math.min(100, (usedLimitValue / limitValue) * 100) : 0;

  const paidDate = card.paidInvoices?.[selectedInvoiceMonth];
  const isClosed = selectedInvoiceMonth < currentOpenInvoiceMonth;
  const isCurrent = selectedInvoiceMonth === currentOpenInvoiceMonth;

  const getInvoiceStatus = () => {
    if (paidDate) {
      return {
        label: 'Fatura paga',
        dot: 'bg-emerald-500',
        text: 'text-emerald-600 dark:text-emerald-400'
      };
    }
    if (isClosed) {
      return {
        label: 'Fatura fechada',
        dot: 'bg-orange-500',
        text: 'text-orange-600 dark:text-orange-400'
      };
    }
    if (isCurrent) {
      return {
        label: 'Fatura atual',
        dot: accent.dotClass,
        text: 'text-text-secondary dark:text-text-secondary-dark'
      };
    }
    return {
      label: 'Fatura futura',
      dot: 'bg-gray-400',
      text: 'text-text-secondary dark:text-text-secondary-dark'
    };
  };

  const statusInfo = getInvoiceStatus();

  const monthShortUpper = format(selectedDate, 'MMM', { locale: ptBR }).toUpperCase();
  const closingDayStr = String(card.closingDay || 1).padStart(2, '0');
  const dueDayStr = String(card.dueDay || 10).padStart(2, '0');

  // Filter and group transactions for this card and selected invoice month
  const groupedInvoiceTransactions = useMemo(() => {
    const items = allTransactions
      .filter(
        t =>
          t.type === TransactionType.CREDIT_CARD_EXPENSE &&
          t.creditCardId === card.id &&
          t.invoiceMonth === selectedInvoiceMonth
      )
      .sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)));

    const groups: Record<string, Transaction[]> = {};
    items.forEach(t => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });

    return Object.entries(groups)
      .map(([date, groupItems]) => ({
        date,
        items: groupItems,
        total: groupItems.reduce((sum, item) => sum + item.amount, 0)
      }))
      .sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)));
  }, [allTransactions, card.id, selectedInvoiceMonth]);

  const totalPurchasesCount = useMemo(
    () => groupedInvoiceTransactions.reduce((acc, g) => acc + g.items.length, 0),
    [groupedInvoiceTransactions]
  );

  const handlePayInvoice = () => {
    markInvoiceAsPaid(card.id, selectedInvoiceMonth);
    if (card.accountId && invoiceTotal > 0) {
      updateAccountBalance(card.accountId, -invoiceTotal);
    }
  };

  const handleAddPurchase = () => {
    setTransactionType(TransactionType.CREDIT_CARD_EXPENSE);
  };

  const confirmDeleteTransaction = () => {
    if (deleteTransactionId) {
      handleDeleteTransaction(deleteTransactionId);
      setDeleteTransactionId(null);
      setSelectedTransaction(null);
    }
  };

  const formatDateHeader = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    return format(date, "dd 'de' MMMM", { locale: ptBR });
  };

  const formatDateDetail = (dateStr: string) => {
    return format(parseISO(dateStr), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const monthsList = [
    'JAN.', 'FEV.', 'MAR.', 'ABR.',
    'MAI.', 'JUN.', 'JUL.', 'AGO.',
    'SET.', 'OUT.', 'NOV.', 'DEZ.'
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-12 font-sans">
      <div className="container max-w-lg mx-auto px-0 sm:px-4 md:max-w-2xl lg:max-w-4xl">
        {/* Colored Card Header Container (adapts to each card's color) */}
        <div
          className={`${cardGradient} text-white rounded-b-[28px] sm:rounded-3xl sm:mt-4 px-4 pt-4 pb-5 mb-5 shadow-lg border-b border-white/10`}
        >
          {/* Top Navigation Row inside Header: Back Arrow + "Detalhes da fatura" */}
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate('/cards')}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-white/10 text-white/90 hover:text-white transition-colors shrink-0"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold text-white/95 tracking-tight">
              Detalhes da fatura
            </h1>
          </div>

          {/* Card Identity Row: Bank Icon + Card Name/Tier/Selector + Brand Pill */}
          <div ref={selectorRef} className="relative">
            <div className="flex items-center justify-between gap-2">
              {/* Clickable Card Identity Area (switches between cards) */}
              <div
                onClick={() =>
                  creditCards.length > 1 && setIsCardSelectorOpen(!isCardSelectorOpen)
                }
                className={`flex items-center gap-3 min-w-0 flex-1 py-0.5 rounded-xl transition-opacity ${
                  creditCards.length > 1 ? 'cursor-pointer hover:opacity-90' : ''
                }`}
              >
                {/* Bank Avatar Squircle */}
                <div className="w-11 h-11 rounded-[14px] overflow-hidden flex items-center justify-center shrink-0 shadow-md border border-white/15 bg-white/10">
                  {account ? (
                    <AccountAvatar
                      account={account}
                      size={44}
                      shape="quadrado"
                      className="w-full h-full object-cover [&>svg]:w-full [&>svg]:h-full"
                    />
                  ) : accent.bankId ? (
                    <BankLogo
                      bankId={accent.bankId}
                      size={44}
                      format="quadrado"
                      className="w-full h-full"
                    />
                  ) : (
                    <Building2 size={22} className="text-white/80" />
                  )}
                </div>

                {/* Card Name & Tier */}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-lg leading-tight truncate">
                      {card.description}
                    </span>
                    {creditCards.length > 1 && (
                      <ChevronDown
                        size={16}
                        className={`text-white/80 shrink-0 transition-transform ${
                          isCardSelectorOpen ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </div>
                  <span className="text-xs text-white/75 font-medium truncate mt-0.5">
                    {getCardBrandLabel(card.brand)}
                  </span>
                </div>
              </div>

              {/* Brand Logo Badge Pill */}
              <div className="w-12 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 ml-2 shadow-sm">
                {getBrandIcon(card.brand, { className: 'w-7 h-5' })}
              </div>
            </div>

            {/* Card Switcher Dropdown */}
            {isCardSelectorOpen && creditCards.length > 1 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase">
                  Selecionar Cartão
                </div>
                {creditCards.map(c => {
                  const cAccount = accounts.find(a => a.id === c.accountId);
                  const cBankId = cAccount?.photoUrl?.startsWith('bank:')
                    ? cAccount.photoUrl.replace('bank:', '')
                    : cAccount?.name;
                  const cAccent = getBankAccent(cBankId, c.description);
                  const isSelected = c.id === card.id;

                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setIsCardSelectorOpen(false);
                        navigate(`/cards/${c.id}?month=${selectedInvoiceMonth}`);
                      }}
                      className={`w-full flex items-center justify-between p-3.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/5 ${
                        isSelected ? 'bg-primary/5 dark:bg-white/5 font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                          {cAccount ? (
                            <AccountAvatar account={cAccount} size={36} shape="quadrado" />
                          ) : cAccent.bankId ? (
                            <BankLogo bankId={cAccent.bankId} size={36} format="quadrado" />
                          ) : (
                            <Building2 size={18} className="text-gray-400" />
                          )}
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate">
                            {c.description}
                          </p>
                          <p className="text-xs text-text-secondary dark:text-text-secondary-dark truncate">
                            {getCardBrandLabel(c.brand)}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 ml-2">
                        {getBrandIcon(c.brand, { className: 'w-6 h-4' })}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Month Navigation Pill inside the Colored Header */}
          <div ref={monthSelectorRef} className="relative mt-4">
            <div className="bg-white/10 hover:bg-white/[0.14] backdrop-blur-md border border-white/10 rounded-2xl py-2.5 px-3 flex items-center justify-between transition-colors">
              <button
                onClick={handlePreviousMonth}
                className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                aria-label="Mês anterior"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => {
                  setViewYear(getYear(selectedDate));
                  setIsMonthPickerOpen(!isMonthPickerOpen);
                }}
                className="flex-1 flex flex-col items-center justify-center py-0.5"
              >
                <span className="font-bold capitalize text-white text-base leading-tight">
                  {format(selectedDate, 'MMMM yyyy', { locale: ptBR })}
                </span>
                <span className="text-xs font-medium text-white/75 mt-0.5">
                  {statusInfo.label}
                </span>
              </button>

              <button
                onClick={handleNextMonth}
                className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                aria-label="Próximo mês"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Month Dropdown Picker */}
            {isMonthPickerOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-4 z-40 animate-in fade-in zoom-in-95 duration-150 text-text-primary dark:text-text-primary-dark">
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={() => setViewYear(prev => prev - 1)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary dark:text-text-secondary-dark"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="text-lg font-bold text-text-primary dark:text-text-primary-dark">
                    {viewYear}
                  </span>
                  <button
                    onClick={() => setViewYear(prev => prev + 1)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary dark:text-text-secondary-dark"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {monthsList.map((mName, idx) => {
                    const isSel =
                      getYear(selectedDate) === viewYear && getMonth(selectedDate) === idx;
                    return (
                      <button
                        key={mName}
                        onClick={() => {
                          const newD = setMonth(setYear(selectedDate, viewYear), idx);
                          updateMonth(newD);
                          setIsMonthPickerOpen(false);
                        }}
                        className={`py-2.5 px-1 text-xs font-bold rounded-xl transition-colors uppercase tracking-wider ${
                          isSel
                            ? 'bg-primary text-white shadow-md'
                            : 'text-text-secondary dark:text-text-secondary-dark hover:bg-gray-50 dark:hover:bg-white/5'
                        }`}
                      >
                        {mName}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
                  <button
                    onClick={() => setIsMonthPickerOpen(false)}
                    className="text-primary text-xs font-semibold hover:opacity-80"
                  >
                    CANCELAR
                  </button>
                  <button
                    onClick={() => {
                      updateMonth(new Date());
                      setIsMonthPickerOpen(false);
                    }}
                    className="text-primary text-xs font-semibold hover:opacity-80"
                  >
                    MÊS ATUAL
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="px-4 sm:px-0">
          {/* Simplified Invoice Summary Card */}
          <div className="bg-white dark:bg-white/5 rounded-2xl p-5 sm:p-6 mb-6 border border-gray-100 dark:border-gray-800 shadow-sm">
            {/* Top row: Label & discreet status */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-text-secondary dark:text-text-secondary-dark font-medium">
                Valor da fatura
              </span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${statusInfo.dot}`} />
                <span className={`text-xs font-medium ${statusInfo.text}`}>
                  {statusInfo.label}
                </span>
              </div>
            </div>

            {/* Main Invoice Value */}
            <div className="flex items-baseline justify-between gap-2 mb-5">
              <p className="text-3xl sm:text-4xl font-bold text-text-primary dark:text-text-primary-dark tracking-tight">
                {formatCurrency(invoiceTotal)}
              </p>
              {paidDate && (
                <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Pago em {new Date(paidDate).toLocaleDateString('pt-BR')}
                </span>
              )}
            </div>

            {/* Limit Progress Bar */}
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden mb-4">
              <div
                className={`${accent.barClass} h-full rounded-full transition-all duration-500`}
                style={{ width: `${limitPercent}%` }}
              />
            </div>

            {/* Two-column Limit Summary (no nested boxes) */}
            <div className="grid grid-cols-2 gap-4 py-3 border-t border-gray-100 dark:border-gray-800/60">
              <div>
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Limite utilizado
                </p>
                <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark mt-0.5">
                  {formatCurrency(usedLimitValue)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Limite disponível
                </p>
                <p className={`text-sm font-semibold mt-0.5 ${accent.textClass}`}>
                  {formatCurrency(availableLimitValue)}
                </p>
              </div>
            </div>

            {/* Compact Single-Section Closing & Due Dates */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800/60 text-xs text-text-secondary dark:text-text-secondary-dark">
              <div>
                <span>Fechamento: </span>
                <span className="font-medium text-text-primary dark:text-text-primary-dark">
                  {closingDayStr} {monthShortUpper}
                </span>
              </div>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <div>
                <span>Vencimento: </span>
                <span className="font-medium text-text-primary dark:text-text-primary-dark">
                  {dueDayStr} {monthShortUpper}
                </span>
              </div>
            </div>

            {/* Pay Invoice Action (when unpaid and has balance) */}
            {!paidDate && invoiceTotal > 0 && (
              <button
                onClick={handlePayInvoice}
                className="w-full mt-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-primary hover:text-white dark:hover:bg-primary text-primary font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} />
                <span>Marcar fatura como paga</span>
              </button>
            )}
          </div>

          {/* Purchases List Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
                  Compras na fatura
                </h2>
                {totalPurchasesCount > 0 && (
                  <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                    ({totalPurchasesCount})
                  </span>
                )}
              </div>

              <button
                onClick={handleAddPurchase}
                className="text-primary hover:bg-primary/10 px-2.5 py-1.5 rounded-full transition-colors flex items-center gap-1 text-sm font-medium"
                title="Adicionar compra"
              >
                <Plus size={18} />
                <span>Adicionar</span>
              </button>
            </div>

            {groupedInvoiceTransactions.length > 0 ? (
              <div className="bg-white dark:bg-white/5 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-5">
                {groupedInvoiceTransactions.map(group => (
                  <div key={group.date}>
                    {/* Date Group Header */}
                    <div className="flex justify-between items-center pb-2 mb-1 border-b border-gray-100 dark:border-gray-800/60">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary dark:text-text-secondary-dark">
                        {formatDateHeader(group.date)}
                      </h3>
                      <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                        {formatCurrency(group.total)}
                      </span>
                    </div>

                    {/* Compact List Items with Discreet Dividers */}
                    <div className="divide-y divide-gray-100 dark:divide-gray-800/60">
                      {group.items.map(item => {
                        const customCat = customCategories.find(c => c.name === item.category);
                        const tagData = AVAILABLE_TAGS.find(t => t.name === item.tag);

                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedTransaction(item)}
                            className="flex items-center justify-between py-3 px-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0 pr-3">
                              {/* Category Icon */}
                              <div className="relative shrink-0">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    customCat?.color ? '' : getCategoryColor(item.category)
                                  }`}
                                  style={
                                    customCat?.color
                                      ? {
                                          backgroundColor: `${customCat.color}26`,
                                          color: customCat.color
                                        }
                                      : undefined
                                  }
                                >
                                  {customCat?.icon
                                    ? renderCategoryIcon(customCat.icon, '', 18)
                                    : getCategoryIcon(item.category)}
                                </div>

                                {tagData && (
                                  <div
                                    className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center ${tagData.color} text-white border border-white dark:border-gray-900`}
                                    title={tagData.name}
                                  >
                                    <tagData.icon size={9} />
                                  </div>
                                )}
                              </div>

                              {/* Description, Category & Date */}
                              <div className="min-w-0">
                                <p className="font-medium text-sm text-text-primary dark:text-text-primary-dark truncate">
                                  {item.description}
                                </p>
                                <div className="flex items-center gap-1.5 text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                                  <span className="truncate">{item.category}</span>
                                  <span className="opacity-40">•</span>
                                  <span className="shrink-0">
                                    {format(parseISO(item.date), 'dd/MM')}
                                  </span>
                                  {item.notes && (
                                    <>
                                      <span className="opacity-40">•</span>
                                      <FileText size={11} className="shrink-0" />
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Value */}
                            <div className="text-right shrink-0">
                              <p className="font-semibold text-sm text-text-primary dark:text-text-primary-dark">
                                {formatCurrency(item.amount)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-white/5 rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-800 shadow-sm">
                <ShoppingBag className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-4">
                  Nenhuma compra registrada nesta fatura
                </p>
                <button
                  onClick={handleAddPurchase}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
                >
                  <Plus size={16} />
                  <span>Adicionar compra</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="bg-white dark:bg-[#1e1e24] w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 relative"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-800 relative">
              <button
                onClick={() => setSelectedTransaction(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center text-center mt-2">
                {(() => {
                  const customCat = customCategories.find(
                    c => c.name === selectedTransaction.category
                  );
                  return (
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                        customCat?.color ? '' : getCategoryColor(selectedTransaction.category)
                      }`}
                      style={
                        customCat?.color
                          ? {
                              backgroundColor: `${customCat.color}26`,
                              color: customCat.color
                            }
                          : undefined
                      }
                    >
                      {customCat?.icon
                        ? renderCategoryIcon(customCat.icon, '', 24)
                        : renderCategoryIcon(
                            getCategoryIconName(selectedTransaction.category),
                            '',
                            24
                          )}
                    </div>
                  );
                })()}

                <h2 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-1">
                  {selectedTransaction.description}
                </h2>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  - {formatCurrency(selectedTransaction.amount)}
                </p>
              </div>
            </div>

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

              {/* Credit Card */}
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                  <CreditCardIcon size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                    Cartão de Crédito
                  </p>
                  <p className="font-medium text-text-primary dark:text-text-primary-dark">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* Invoice Month */}
              {selectedTransaction.invoiceMonth && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500">
                    <Calendar size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      Fatura
                    </p>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark capitalize">
                      {format(parseISO(`${selectedTransaction.invoiceMonth}-01`), 'MMMM yyyy', {
                        locale: ptBR
                      })}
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
                        const tagData = AVAILABLE_TAGS.find(
                          t => t.name === selectedTransaction.tag
                        );
                        return tagData ? (
                          <>
                            <div
                              className={`w-4 h-4 rounded-full flex items-center justify-center ${tagData.color} text-white`}
                            >
                              <tagData.icon size={10} />
                            </div>
                            <p className="font-medium text-text-primary dark:text-text-primary-dark">
                              {selectedTransaction.tag}
                            </p>
                          </>
                        ) : (
                          <p className="font-medium text-text-primary dark:text-text-primary-dark">
                            {selectedTransaction.tag}
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedTransaction.notes && (
                <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-2xl border border-yellow-100 dark:border-yellow-900/30">
                  <h4 className="text-xs font-bold text-yellow-600 dark:text-yellow-500 uppercase mb-2 flex items-center gap-2">
                    <FileText size={14} /> Notas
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
                  startEditTransaction(selectedTransaction);
                  setSelectedTransaction(null);
                }}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-white/5 text-primary font-medium hover:bg-gray-200 dark:hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <Edit2 size={18} /> Editar
              </button>
              <button
                onClick={() => setDeleteTransactionId(selectedTransaction.id)}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-white/5 text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 size={18} /> Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Transaction Confirmation */}
      <ConfirmDialog
        open={!!deleteTransactionId}
        onOpenChange={open => !open && setDeleteTransactionId(null)}
        title="Excluir Transação"
        description="Tem certeza que deseja excluir esta compra da fatura? Esta ação não pode ser desfeita."
        onConfirm={confirmDeleteTransaction}
      />
    </div>
  );
};

export default CardInvoiceDetails;
