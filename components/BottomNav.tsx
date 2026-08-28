import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PieChart, Plus, CreditCard, Menu } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import AddMenu from './AddMenu';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsAddMenuOpen, isAddMenuOpen } = useTransactions();

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {isAddMenuOpen && <AddMenu />}
      
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-background-dark border-t border-gray-100 dark:border-gray-800 z-30 pb-safe safe-area-inset-bottom">
        <div className="container max-w-lg mx-auto px-4">
          <div className="flex justify-between items-center py-2">
            <button 
              onClick={() => navigate('/')} 
              className={`p-2 flex flex-col items-center ${isActive('/') ? 'text-primary' : 'text-text-secondary dark:text-text-secondary-dark'}`}
            >
              <Home className="w-6 h-6" />
              <span className="text-xs mt-1">Início</span>
            </button>
            
            <button 
              onClick={() => navigate('/activity')} 
              className={`p-2 flex flex-col items-center ${isActive('/activity') ? 'text-primary' : 'text-text-secondary dark:text-text-secondary-dark'}`}
            >
              <PieChart className="w-6 h-6" />
              <span className="text-xs mt-1">Atividade</span>
            </button>
            
            <button 
              onClick={() => setIsAddMenuOpen(true)} 
              className="bg-primary rounded-[36px] w-[80px] h-[72px] -mt-10 shadow-lg flex flex-col items-center justify-center z-40 border-[4px] border-white dark:border-background-dark hover:scale-105 transition-transform active:scale-95"
            >
              <Plus className="w-6 h-6 text-white mb-0.5" />
              <span className="text-[10px] font-medium text-white leading-none">Adicionar</span>
            </button>
            
            <button 
              onClick={() => navigate('/cards')} 
              className={`p-2 flex flex-col items-center ${isActive('/cards') ? 'text-primary' : 'text-text-secondary dark:text-text-secondary-dark'}`}
            >
              <CreditCard className="w-6 h-6" />
              <span className="text-xs mt-1">Cartões</span>
            </button>
            
            <button 
              onClick={() => navigate('/menu')} 
              className={`p-2 flex flex-col items-center ${isActive('/menu') ? 'text-primary' : 'text-text-secondary dark:text-text-secondary-dark'}`}
            >
              <Menu className="w-6 h-6" />
              <span className="text-xs mt-1">Menu</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default BottomNav;