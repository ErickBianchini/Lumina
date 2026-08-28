import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, FileQuestion, Mail } from 'lucide-react';
import BottomNav from './BottomNav';

const Help: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
      <div className="container max-w-lg mx-auto px-4">
        <div className="flex items-center gap-4 p-4 md:px-0">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Central de Ajuda</h1>
        </div>
        
        <div className="space-y-4">
          <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm flex items-start gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
             <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full text-blue-600">
               <MessageCircle size={24} />
             </div>
             <div>
               <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">Chat em tempo real</h3>
               <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">Converse com nosso suporte agora mesmo.</p>
             </div>
          </div>

          <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm flex items-start gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
             <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full text-green-600">
               <FileQuestion size={24} />
             </div>
             <div>
               <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">Perguntas Frequentes</h3>
               <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">Tire suas dúvidas sobre o app.</p>
             </div>
          </div>

          <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm flex items-start gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
             <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full text-purple-600">
               <Mail size={24} />
             </div>
             <div>
               <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">E-mail</h3>
               <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">suporte@lumina.finance</p>
             </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Help;