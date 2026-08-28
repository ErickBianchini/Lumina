import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BottomNav from './BottomNav';

const Terms: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
      <div className="container max-w-lg mx-auto px-4">
        <div className="flex items-center gap-4 p-4 md:px-0">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Termos de Uso</h1>
        </div>
        
        <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm text-text-primary dark:text-text-primary-dark">
          <h2 className="text-lg font-semibold mb-4">1. Aceitação dos Termos</h2>
          <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-4 leading-relaxed">
            Ao baixar e usar o Lumina Finance, você concorda com estes termos. Se você discordar de qualquer parte dos termos, não deverá usar este aplicativo.
          </p>
          
          <h2 className="text-lg font-semibold mb-4">2. Uso da Licença</h2>
          <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-4 leading-relaxed">
            É concedida permissão para baixar temporariamente uma cópia do Lumina Finance apenas para uso pessoal e não comercial.
          </p>

          <h2 className="text-lg font-semibold mb-4">3. Isenção de Responsabilidade</h2>
          <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-4 leading-relaxed">
            O material no Lumina Finance é fornecido "como está". Não damos garantias, expressas ou implícitas, e por este meio isentamos todas as outras garantias.
          </p>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Terms;