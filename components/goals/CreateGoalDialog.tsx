import React, { useState } from 'react';
import { X } from 'lucide-react';

interface CreateGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { title: string; targetValue: number; category: string; targetDate: string; image: string | null }) => void;
}

const CreateGoalDialog: React.FC<CreateGoalDialogProps> = ({ open, onOpenChange, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [category, setCategory] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      targetValue: parseFloat(targetValue.replace(',', '.')),
      category,
      targetDate,
      image: photo ? URL.createObjectURL(photo) : null
    });
    
    // Reset form
    setTitle('');
    setTargetValue('');
    setCategory('');
    setTargetDate('');
    setPhoto(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md shrink-0 mt-8 mb-auto sm:my-auto overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 border border-white/10 ring-1 ring-white/5">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Nova Meta</h2>
          <button onClick={() => onOpenChange(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">Nome da meta</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/20 outline-none text-text-primary dark:text-text-primary-dark transition-all"
              placeholder="Ex: Viagem para Europa"
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">Valor alvo (R$)</label>
            <input 
              type="number"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/20 outline-none text-text-primary dark:text-text-primary-dark transition-all"
              placeholder="10000.00"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">Categoria</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary outline-none text-text-primary dark:text-text-primary-dark transition-all appearance-none"
                required
              >
                <option value="">Selecione</option>
                <option value="Viagem">Viagem</option>
                <option value="Eletrônicos">Eletrônicos</option>
                <option value="Veículo">Veículo</option>
                <option value="Casa">Casa</option>
                <option value="Investimento">Investimento</option>
                <option value="Educação">Educação</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">Data Alvo</label>
              <input 
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary outline-none text-text-primary dark:text-text-primary-dark transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark mb-2">Imagem (Opcional)</label>
            <input 
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  setPhoto(e.target.files[0]);
                }
              }}
              className="w-full p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/20 outline-none text-text-primary dark:text-text-primary-dark transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
            />
          </div>

          <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98] transition-all mt-4">
            Criar Meta
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateGoalDialog;