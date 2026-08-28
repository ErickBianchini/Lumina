import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, Plus, Trash2, X, CheckCircle2, TrendingDown, Layers } from "lucide-react";
import { useParcelContext } from "../context/ParcelContext";
import ConfirmDialog from "./ConfirmDialog";

const Parcels: React.FC = () => {
  const navigate = useNavigate();
  const { parcels, addParcel, deleteParcel, payInstallment, getRemainingTotal } = useParcelContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [deleteParcelId, setDeleteParcelId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [installmentValue, setInstallmentValue] = useState('');
  const [totalInstallments, setTotalInstallments] = useState('');
  const [paidInstallments, setPaidInstallments] = useState('0');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !installmentValue || !totalInstallments) return;

    addParcel({
      title,
      installmentValue: parseFloat(installmentValue.replace(',', '.')),
      totalInstallments: parseInt(totalInstallments),
      paidInstallments: parseInt(paidInstallments) || 0
    });

    // Reset and Close
    setTitle('');
    setInstallmentValue('');
    setTotalInstallments('');
    setPaidInstallments('0');
    setIsDialogOpen(false);
  };

  const toggleDropdown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const handleDelete = (id: string) => {
    setDeleteParcelId(id);
    setOpenDropdownId(null);
  };

  const confirmDeleteParcel = () => {
    if (deleteParcelId) {
      deleteParcel(deleteParcelId);
      setDeleteParcelId(null);
    }
  };

  const handlePay = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    payInstallment(id);
  };

  const formatCurrency = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-6 flex flex-col font-sans" onClick={() => setOpenDropdownId(null)}>
      <div className="container max-w-lg mx-auto px-4 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-0 md:py-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/menu')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
            </button>
            <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Meus Parcelamentos</h1>
          </div>
          <button onClick={() => setIsDialogOpen(true)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-primary dark:text-text-primary-dark transition-colors">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Total Pending Card */}
        {parcels.length > 0 && (
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 mb-8 text-white shadow-lg relative overflow-hidden">
             <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
             <div className="flex items-center gap-3 mb-2 opacity-90">
                <TrendingDown className="w-5 h-5" />
                <span className="text-sm font-medium">Restante a pagar</span>
             </div>
             <div className="text-3xl font-bold mb-1">
                {formatCurrency(getRemainingTotal())}
             </div>
             <p className="text-sm opacity-70">Soma de todas as parcelas pendentes</p>
          </div>
        )}

        {/* List */}
        <div className="space-y-4 pb-24">
          {parcels.length > 0 ? parcels.map((parcel) => {
            const progress = (parcel.paidInstallments / parcel.totalInstallments) * 100;
            const isCompleted = parcel.paidInstallments >= parcel.totalInstallments;

            return (
              <div
                key={parcel.id}
                className={`relative bg-white dark:bg-white/5 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 transition-all ${isCompleted ? 'opacity-80' : ''}`}
              >
                {/* Card Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                        <Layers className="w-5 h-5" />
                     </div>
                     <div>
                        <h3 className="font-bold text-text-primary dark:text-text-primary-dark leading-tight">{parcel.title}</h3>
                        <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                            Total: {formatCurrency(parcel.totalValue)}
                        </p>
                     </div>
                  </div>
                  
                  <div className="relative">
                    <button 
                      onClick={(e) => toggleDropdown(parcel.id, e)}
                      className="p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-full"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {openDropdownId === parcel.id && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                           <button 
                             onClick={(e) => { e.stopPropagation(); handleDelete(parcel.id); }}
                             className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors font-medium flex items-center gap-2"
                           >
                             <Trash2 size={16} /> Excluir
                           </button>
                        </div>
                    )}
                  </div>
                </div>

                {/* Main Info */}
                <div className="flex justify-between items-end mb-3">
                    <div>
                        <p className="text-xs text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide font-semibold mb-1">
                            Parcela Atual
                        </p>
                        <p className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                            {formatCurrency(parcel.installmentValue)}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
                            {parcel.paidInstallments} <span className="text-gray-400 font-normal">/ {parcel.totalInstallments}</span>
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden mb-4">
                    <div 
                        className={`h-full rounded-full transition-all duration-500 ease-out ${isCompleted ? 'bg-green-500' : 'bg-primary'}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Action Button */}
                {!isCompleted ? (
                    <button 
                        onClick={(e) => handlePay(parcel.id, e)}
                        className="w-full py-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-primary hover:text-white dark:hover:bg-primary text-primary font-semibold text-sm transition-all flex items-center justify-center gap-2 group"
                    >
                        <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        Marcar parcela como paga
                    </button>
                ) : (
                    <div className="w-full py-3 rounded-xl bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 font-semibold text-sm flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Finalizado
                    </div>
                )}
              </div>
            );
          }) : (
            <div className="flex flex-col items-center justify-center py-12 text-center opacity-60">
                <Layers className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Nenhum parcelamento</p>
                <p className="text-sm text-text-secondary dark:text-text-secondary-dark">Adicione compras parceladas para acompanhar.</p>
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button 
        onClick={() => setIsDialogOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-dark rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 z-20 text-white"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#1e1e24] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-text-primary dark:text-text-primary-dark">Novo Parcelamento</h3>
              <button 
                onClick={() => setIsDialogOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">
                  Título (O que você comprou?)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  placeholder="Ex: Impressora Epson"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">
                  Valor da Parcela (R$)
                </label>
                <input
                  type="number"
                  value={installmentValue}
                  onChange={(e) => setInstallmentValue(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">
                    Total de Parcelas
                    </label>
                    <input
                    type="number"
                    value={totalInstallments}
                    onChange={(e) => setTotalInstallments(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                    placeholder="Ex: 12"
                    required
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">
                    Já pagou quantas?
                    </label>
                    <input
                    type="number"
                    value={paidInstallments}
                    onChange={(e) => setPaidInstallments(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary rounded-xl px-4 py-3 text-text-primary dark:text-text-primary-dark focus:outline-none transition-colors"
                    placeholder="0"
                    />
                </div>
              </div>

              <div className="pt-4">
                 <div className="flex justify-between text-sm mb-4 p-3 bg-gray-50 dark:bg-white/5 rounded-xl">
                    <span className="text-text-secondary dark:text-text-secondary-dark">Valor Total Estimado:</span>
                    <span className="font-bold text-text-primary dark:text-text-primary-dark">
                        {installmentValue && totalInstallments 
                            ? formatCurrency(parseFloat(installmentValue) * parseInt(totalInstallments)) 
                            : 'R$ 0,00'}
                    </span>
                 </div>

                 <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-primary text-white font-semibold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors"
                 >
                    Adicionar Parcelamento
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteParcelId}
        onOpenChange={(open) => !open && setDeleteParcelId(null)}
        title="Excluir Parcelamento"
        description="Tem certeza que deseja excluir este parcelamento? Todas as parcelas associadas serão removidas. Esta ação não pode ser desfeita."
        onConfirm={confirmDeleteParcel}
      />
    </div>
  );
};

export default Parcels;