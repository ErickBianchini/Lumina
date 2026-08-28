import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BottomNav from './BottomNav';

const AboutApp: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans">
      <div className="container max-w-lg mx-auto px-4">
        <div className="flex items-center gap-4 p-4 md:px-0">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-text-primary dark:text-text-primary-dark" />
          </button>
          <h1 className="text-2xl font-medium text-text-primary dark:text-text-primary-dark">Sobre o App</h1>
        </div>
        
        <div className="bg-white dark:bg-white/5 rounded-2xl p-8 shadow-sm text-center flex flex-col items-center">
          <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center text-white text-4xl font-bold mb-6 shadow-lg shadow-primary/30">
            L
          </div>
          
          <h2 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Lumina Finance</h2>
          <p className="text-text-secondary dark:text-text-secondary-dark mb-8">Versão 1.0.2</p>

          <p className="text-sm text-text-secondary dark:text-text-secondary-dark leading-relaxed mb-8">
            O Lumina Finance é o seu companheiro definitivo para gestão financeira pessoal. Desenvolvido com foco na experiência do usuário e simplicidade.
          </p>

          <div className="w-full pt-6 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
              © 2024 Lumina Inc. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default AboutApp;