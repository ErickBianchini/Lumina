import React, { useState, useMemo } from 'react';
import { X, ChevronRight, ArrowLeft, Search, Building2, Check } from 'lucide-react';
import { ALL_BANKS, POPULAR_BANKS, BankLogo, getBankInfo, OtherBankIcon } from './BankIcons';
import { formatCurrencyInput } from '../../utils/transactionUtils';

interface CreateAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; photo: File | null; balance: string; bankId?: string }) => void;
}

type BankFilterCategory = 'all' | 'popular' | 'digital' | 'traditional' | 'invest' | 'payment';

const CATEGORY_TABS: { id: BankFilterCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'popular', label: 'Populares' },
  { id: 'digital', label: 'Digitais' },
  { id: 'traditional', label: 'Tradicionais' },
  { id: 'invest', label: 'Investimentos' },
  { id: 'payment', label: 'Pagamentos' },
];

const CreateAccountDialog: React.FC<CreateAccountDialogProps> = ({ open, onOpenChange, onSubmit }) => {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [view, setView] = useState<'form' | 'bank-selection'>('form');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<BankFilterCategory>('all');

  const filteredBanks = useMemo(() => {
    let list = ALL_BANKS;
    if (activeCategory !== 'all') {
      list = list.filter(b => b.category === activeCategory);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter(b => 
        b.name.toLowerCase().includes(term) ||
        b.id.toLowerCase().includes(term) ||
        (b.shortName && b.shortName.toLowerCase().includes(term))
      );
    }
    return list;
  }, [activeCategory, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, balance, photo, bankId: selectedBank || undefined });
    setName('');
    setBalance('');
    setPhoto(null);
    setSelectedBank(null);
    setSearchTerm('');
    setActiveCategory('all');
    setView('form');
  };

  const handleClose = () => {
    onOpenChange(false);
    setView('form');
    setSearchTerm('');
  };

  const handleSelectBank = (bankId: string, bankName: string) => {
    setSelectedBank(bankId);
    if (!name || ALL_BANKS.some(b => b.name === name)) {
      setName(bankName === 'Outro Banco' ? '' : bankName);
    }
    setView('form');
  };

  if (!open) return null;

  const selectedBankInfo = selectedBank ? getBankInfo(selectedBank) : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#161b22] rounded-3xl w-full max-w-md shrink-0 mt-8 mb-auto sm:my-auto overflow-hidden shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200 flex flex-col border border-white/10 ring-1 ring-white/5">
        
        {view === 'form' ? (
          <>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Nova Conta</h2>
              <button 
                onClick={handleClose} 
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-white p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
              
              {/* Bank Selector Button */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">
                    Instituição Bancária
                  </label>
                  {selectedBank && (
                    <button
                      type="button"
                      onClick={() => setSelectedBank(null)}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Remover banco
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setView('bank-selection')}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/10 hover:border-primary/30 outline-none text-gray-900 dark:text-white transition-all duration-200 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {selectedBankInfo && selectedBank !== 'other' ? (
                      <>
                        <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm flex items-center justify-center">
                          <BankLogo bankId={selectedBankInfo.id} size={40} format="circulo" />
                        </div>
                        <div className="text-left">
                          <span className="font-semibold text-base block leading-tight">{selectedBankInfo.name}</span>
                          <span className="text-xs text-text-secondary dark:text-gray-400 font-medium">Banco selecionado</span>
                        </div>
                      </>
                    ) : selectedBank === 'other' ? (
                      <>
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shadow-sm">
                          <Building2 size={20} className="text-gray-600 dark:text-gray-300" />
                        </div>
                        <span className="font-medium text-base">Outro Banco</span>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                          <Building2 size={20} />
                        </div>
                        <span className="text-gray-400 text-base">Selecionar banco brasileiro</span>
                      </>
                    )}
                  </div>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-primary transition-colors shrink-0" />
                </button>
              </div>

              {/* Account Name */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">
                  Nome da conta
                </label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                  placeholder="Ex: Nubank, Carteira..."
                  required
                />
              </div>
              
              {/* Initial Balance */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">
                  Saldo inicial (R$)
                </label>
                <input 
                  type="text" 
                  value={balance}
                  onChange={(e) => setBalance(formatCurrencyInput(e.target.value))}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                  placeholder="0,00"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-gradient-to-r from-primary to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-6 relative overflow-hidden"
              >
                Criar Conta
              </button>
            </form>
          </>
        ) : (
          <>
            {/* Bank Selection View */}
            <div className="flex justify-between items-center p-4 px-6 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView('form')} 
                  className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
                >
                  <ArrowLeft size={20} className="text-gray-900 dark:text-white" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Selecionar Banco</h2>
                  <p className="text-xs text-text-secondary dark:text-gray-400">{ALL_BANKS.length} instituições disponíveis</p>
                </div>
              </div>
              <button 
                onClick={handleClose} 
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-white p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  type="text"
                  placeholder="Buscar por nome (ex: Nubank, Inter, Itaú)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-text-primary dark:text-text-primary-dark focus:ring-2 focus:ring-primary/50 focus:border-transparent outline-none transition-all placeholder-gray-400"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 -mb-1">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-all ${
                      activeCategory === tab.id
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-gray-200/60 dark:bg-white/5 text-text-secondary dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Banks Grid */}
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              {filteredBanks.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {filteredBanks.map((bank) => {
                    const isSelected = selectedBank === bank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => handleSelectBank(bank.id, bank.name)}
                        className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200 group text-center cursor-pointer ${
                          isSelected
                            ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                            : 'border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 hover:border-primary/30'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-white rounded-full flex items-center justify-center">
                            <Check size={10} strokeWidth={3} />
                          </div>
                        )}
                        <div className="w-11 h-11 rounded-full overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-200 flex items-center justify-center">
                          {bank.id === 'other' ? (
                            <OtherBankIcon size={20} />
                          ) : (
                            <BankLogo bankId={bank.id} size={44} format="circulo" />
                          )}
                        </div>
                        <span className="text-xs font-medium text-gray-800 dark:text-gray-200 line-clamp-2 leading-tight">
                          {bank.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-sm text-text-secondary dark:text-gray-400 mb-2">
                    Nenhum banco encontrado para "{searchTerm}"
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectBank('other', searchTerm || 'Outro Banco')}
                    className="text-xs text-primary font-semibold hover:underline"
                  >
                    Usar "{searchTerm || 'Outro Banco'}" como conta personalizada
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateAccountDialog;
