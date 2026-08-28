import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, MoreVertical, Search, Wallet, TrendingUp, Trash2 } from "lucide-react";
import { useAccounts } from "../context/AccountContext";
import MonthSelector from "./activity/MonthSelector";
import { addMonths, subMonths } from "date-fns";
import CreateAccountDialog from "./transaction/CreateAccountDialog";
import { getBankIcon, getBankInfo, AccountAvatar } from "./transaction/BankIcons";

const Accounts = () => {
  const navigate = useNavigate();
  const { accounts, getTotalBalance, deleteAccount, addAccount } = useAccounts();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handlePreviousMonth = () => {
    setCurrentDate(prevDate => subMonths(prevDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prevDate => addMonths(prevDate, 1));
  };

  const handleSelectMonth = (date: Date) => {
    setCurrentDate(date);
  };

  const handleCreateAccount = (data: { name: string; photo: File | null; balance: string; bankId?: string }) => {
    let photoUrl = null;
    let color: string | undefined = undefined;
    let type: string = 'Conta Corrente';

    if (data.bankId) {
      photoUrl = `bank:${data.bankId}`;
      const bankInfo = getBankInfo(data.bankId);
      color = bankInfo.color;
      if (data.bankId === 'nubank' || data.bankId === 'picpay' || data.bankId === 'mercadopago' || data.bankId === 'pagbank') {
        type = 'Conta Pagamento';
      } else if (data.bankId === 'xp' || data.bankId === 'btg' || data.bankId === 'rico') {
        type = 'Conta Investimento';
      } else if (data.bankId === 'wise' || data.bankId === 'nomad' || data.bankId === 'avenue' || data.bankId === 'revolut') {
        type = 'Conta Global';
      }
    } else if (data.photo) {
      photoUrl = URL.createObjectURL(data.photo);
    }
    addAccount({ name: data.name, balance: data.balance, photoUrl, color, type });
    setIsDialogOpen(false);
  };

  const handleAccountClick = (accountId: string) => {
    navigate(`/accounts/${accountId}`);
  };

  const toggleDropdown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  // Filter accounts based on search
  const filteredAccounts = accounts.filter(acc => 
    acc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-6 flex flex-col font-sans transition-colors duration-200" onClick={() => setOpenDropdownId(null)}>
      <div className="container max-w-lg mx-auto px-4 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-0 md:py-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/menu")} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Contas</h1>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Buscar conta..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-white/5 border-none rounded-2xl py-4 pl-12 pr-4 text-text-primary dark:text-text-primary-dark shadow-sm placeholder-gray-400 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
          />
        </div>

        {/* Month Selector */}
        <div className="mb-6">
          <MonthSelector
            currentDate={currentDate}
            onPreviousMonth={handlePreviousMonth}
            onNextMonth={handleNextMonth}
            onSelectMonth={handleSelectMonth}
          />
        </div>

        {/* Premium Balance Card */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-black dark:to-gray-900 rounded-3xl p-6 mb-8 shadow-lg text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl pointer-events-none"></div>
          
          <div className="flex items-center gap-3 mb-2 opacity-80">
            <Wallet className="w-5 h-5" />
            <span className="text-sm font-medium tracking-wide">Patrimônio Total</span>
          </div>
          
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-2xl font-medium opacity-60">R$</span>
            <span className="text-4xl font-bold tracking-tight">{getTotalBalance()}</span>
          </div>

          <div className="flex items-center gap-2 text-sm bg-white/10 w-fit px-3 py-1.5 rounded-full backdrop-blur-sm">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-medium">+2.5%</span>
            <span className="opacity-60">este mês</span>
          </div>
        </div>

        {/* List Title */}
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Minhas contas</h3>
            <span className="text-sm text-text-secondary dark:text-text-secondary-dark">{filteredAccounts.length} contas</span>
        </div>

        {/* Accounts List - Standard Card Style (Individual Cards) */}
        <div className="space-y-3 pb-24">
        {filteredAccounts.length > 0 ? (
            filteredAccounts.map((account) => (
            <div 
                key={account.id} 
                className="group flex items-center justify-between p-4 bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                onClick={() => handleAccountClick(account.id)}
            >
                <div className="flex items-center gap-4 flex-1">
                    {/* Account Icon - Square with rounded corners */}
                    <div className="relative flex shrink-0 overflow-hidden rounded-2xl w-12 h-12 shadow-sm">
                      <AccountAvatar account={account} size={48} shape="quadrado" />
                    </div>

                    {/* Info */}
                    <div className="flex flex-col">
                        <span className="text-base font-semibold text-text-primary dark:text-text-primary-dark group-hover:text-primary transition-colors">
                            {account.name}
                        </span>
                        {/* Account Type - Added below name */}
                        <span className="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">
                            {account.type || 'Conta'}
                        </span>
                    </div>
                </div>
                
                {/* Right Side: Balance & Actions */}
                <div className="flex items-center gap-3">
                    <div className="text-right">
                    <p className="text-base font-bold text-text-primary dark:text-text-primary-dark">
                        R$ {account.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    </div>

                    <div className="relative">
                        <button 
                        onClick={(e) => toggleDropdown(account.id, e)} 
                        className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 transition-colors"
                        >
                        <MoreVertical className="w-5 h-5" />
                        </button>
                        
                        {openDropdownId === account.id && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                            <button 
                            onClick={(e) => { e.stopPropagation(); deleteAccount(account.id); }}
                            className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors font-medium flex items-center gap-2"
                            >
                            <Trash2 size={16} /> Excluir
                            </button>
                        </div>
                        )}
                    </div>
                </div>
            </div>
            ))
        ) : (
            <div className="text-center py-12 opacity-50">
            <p className="text-text-secondary dark:text-text-secondary-dark">Nenhuma conta encontrada.</p>
            </div>
        )}
        </div>

      </div>

      {/* FAB */}
      <button 
        onClick={() => setIsDialogOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-dark text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95 z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      <CreateAccountDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleCreateAccount}
      />
    </div>
  );
};

export default Accounts;