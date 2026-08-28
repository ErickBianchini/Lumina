
import React, { useState } from 'react';
import { X, CreditCard as CardIcon, ChevronRight, ArrowLeft, Building2 } from 'lucide-react';
import { MastercardIcon, VisaIcon, EloIcon, AmexIcon, HipercardIcon, OtherIcon } from './BrandIcons';
import { useAccounts } from '../../context/AccountContext';

interface CreateCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { description: string; brand: string; limit: string; closingDay: number; dueDay: number; accountId?: string }) => void;
}

const BRANDS = [
  { id: 'mastercard', name: 'Mastercard', icon: <MastercardIcon /> },
  { id: 'visa', name: 'Visa', icon: <VisaIcon /> },
  { id: 'elo', name: 'Elo', icon: <EloIcon /> },
  { id: 'amex', name: 'American Express', icon: <AmexIcon /> },
  { id: 'hipercard', name: 'Hipercard', icon: <HipercardIcon /> },
  { id: 'other', name: 'Outra', icon: <OtherIcon /> },
];

const CreateCardDialog: React.FC<CreateCardDialogProps> = ({ open, onOpenChange, onSubmit }) => {
  const { accounts } = useAccounts();
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('mastercard');
  const [limit, setLimit] = useState('');
  const [closingDay, setClosingDay] = useState<number | ''>('');
  const [dueDay, setDueDay] = useState<number | ''>('');
  const [accountId, setAccountId] = useState<string>('');
  const [view, setView] = useState<'form' | 'brand-selection' | 'account-selection'>('form');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple formatter to ensure it looks like currency if user just types numbers
    let formattedLimit = limit;
    if (!limit.includes(',') && !limit.includes('.')) {
        formattedLimit = `${limit},00`;
    } else if (limit.includes('.') && !limit.includes(',')) {
        // If user typed 5000.00, replace dot with comma for consistency with app locale
        formattedLimit = limit.replace('.', ',');
    }

    onSubmit({ 
      description, 
      brand, 
      limit: formattedLimit,
      closingDay: Number(closingDay) || 1,
      dueDay: Number(dueDay) || 10,
      accountId: accountId || undefined
    });
    
    // Reset form
    setDescription('');
    setBrand('mastercard');
    setLimit('');
    setClosingDay('');
    setDueDay('');
    setAccountId('');
    setView('form');
  };

  const handleClose = () => {
    onOpenChange(false);
    setView('form');
  };

  const selectedBrand = BRANDS.find(b => b.id === brand) || BRANDS[0];
  const selectedAccount = accounts.find(a => a.id === accountId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#161b22] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] border border-white/10 ring-1 ring-white/5">
        
        {view === 'form' ? (
          <>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                    <CardIcon size={24} />
                 </div>
                 <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Novo Cartão</h2>
              </div>
              <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-white p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Nome do cartão</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                  placeholder="Ex: Nubank Ultravioleta"
                  autoFocus
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Bandeira</label>
                <button
                  type="button"
                  onClick={() => setView('brand-selection')}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/10 hover:border-primary/30 outline-none text-gray-900 dark:text-white transition-all duration-200 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="scale-110 p-1 bg-white dark:bg-white/5 rounded-lg">
                      {selectedBrand.icon}
                    </div>
                    <span className="font-medium text-lg">{selectedBrand.name}</span>
                  </div>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-primary transition-colors" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Banco (Opcional)</label>
                <button
                  type="button"
                  onClick={() => setView('account-selection')}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/10 hover:border-primary/30 outline-none text-gray-900 dark:text-white transition-all duration-200 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 rounded-lg">
                      <Building2 size={20} />
                    </div>
                    <span className={`font-medium text-lg ${!selectedAccount ? 'text-gray-400' : ''}`}>
                      {selectedAccount ? selectedAccount.name : 'Selecionar banco'}
                    </span>
                  </div>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-primary transition-colors" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Limite (R$)</label>
                <input 
                  type="text"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                  placeholder="Ex: 5000,00"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Dia de Fechamento</label>
                  <input 
                    type="number"
                    min="1"
                    max="31"
                    value={closingDay}
                    onChange={(e) => setClosingDay(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                    placeholder="Ex: 1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1 block">Dia de Vencimento</label>
                  <input 
                    type="number"
                    min="1"
                    max="31"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-primary/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-primary/10 outline-none text-gray-900 dark:text-white transition-all duration-200 placeholder-gray-400/60 text-lg font-medium"
                    placeholder="Ex: 10"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-gradient-to-r from-primary to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-6 relative overflow-hidden">
                Adicionar Cartão
              </button>
            </form>
          </>
        ) : view === 'brand-selection' ? (
          <>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                 <button onClick={() => setView('form')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                    <ArrowLeft size={20} className="text-text-primary dark:text-white" />
                 </button>
                 <h2 className="text-xl font-bold text-text-primary dark:text-white">Selecionar Bandeira</h2>
              </div>
            </div>
            
            <div className="p-4 overflow-y-auto">
              <div className="space-y-3">
                {BRANDS.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setBrand(b.id);
                      setView('form');
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      brand === b.id 
                        ? 'border-primary bg-primary/10 dark:bg-primary/20' 
                        : 'border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="scale-125">
                        {b.icon}
                      </div>
                      <span className="font-medium text-text-primary dark:text-white text-lg">{b.name}</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      brand === b.id ? 'border-primary' : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {brand === b.id && <div className="w-3 h-3 rounded-full bg-primary" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : view === 'account-selection' ? (
          <>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                 <button onClick={() => setView('form')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                    <ArrowLeft size={20} className="text-text-primary dark:text-white" />
                 </button>
                 <h2 className="text-xl font-bold text-text-primary dark:text-white">Selecionar Banco</h2>
              </div>
            </div>
            
            <div className="p-4 overflow-y-auto">
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setAccountId('');
                    setView('form');
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    accountId === '' 
                      ? 'border-primary bg-primary/10 dark:bg-primary/20' 
                      : 'border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-gray-100 dark:bg-white/10 text-gray-500 rounded-lg">
                      <Building2 size={20} />
                    </div>
                    <span className="font-medium text-text-primary dark:text-white text-lg">Nenhum</span>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    accountId === '' ? 'border-primary' : 'border-gray-300 dark:border-gray-600'
                  }`}>
                    {accountId === '' && <div className="w-3 h-3 rounded-full bg-primary" />}
                  </div>
                </button>
                
                {accounts.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      setAccountId(a.id);
                      setView('form');
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      accountId === a.id 
                        ? 'border-primary bg-primary/10 dark:bg-primary/20' 
                        : 'border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: a.color || '#6b7280' }}
                      >
                        {a.name.charAt(0)}
                      </div>
                      <span className="font-medium text-text-primary dark:text-white text-lg">{a.name}</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      accountId === a.id ? 'border-primary' : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {accountId === a.id && <div className="w-3 h-3 rounded-full bg-primary" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default CreateCardDialog;
