import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home as HomeIcon, 
  PieChart, 
  CreditCard, 
  Building2, 
  Bookmark, 
  Target, 
  Settings as SettingsIcon, 
  LogOut,
  MessageSquare,
  Calendar as CalendarIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from './Logo';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { profileImage } = useSettings();
  const { t } = useLanguage();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const menuItems = [
    { icon: HomeIcon, label: t('Início'), path: '/' },
    { icon: PieChart, label: t('Atividade'), path: '/activity' },
    { icon: CreditCard, label: t('Cartões'), path: '/cards' },
    { icon: Building2, label: t('Contas'), path: '/accounts' },
    { icon: Bookmark, label: t('Categorias'), path: '/categories' },
    { icon: Target, label: t('Metas'), path: '/goals' },
    { icon: CalendarIcon, label: t('Calendário'), path: '/calendar' },
    { icon: MessageSquare, label: t('Chat com IA'), path: '/chat' },
    { icon: SettingsIcon, label: t('Configurações'), path: '/settings' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed top-0 left-0 bg-white dark:bg-[#1e293b] border-r border-gray-100 dark:border-gray-800 z-30 transition-all duration-200">
      {/* Brand Section */}
      <div className="p-6 flex items-center gap-3 border-b border-gray-50 dark:border-gray-800/50">
        <Logo className="w-10 h-10" />
        <span className="font-bold text-xl text-text-primary dark:text-text-primary-dark tracking-tight">
          Lumina
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
                active 
                  ? 'bg-primary text-white shadow-md shadow-primary/15' 
                  : 'text-text-secondary dark:text-text-secondary-dark hover:bg-gray-50 dark:hover:bg-white/5 hover:text-text-primary dark:hover:text-text-primary-dark'
              }`}
            >
              <item.icon className={`w-5 h-5 ${active ? 'text-white' : 'text-text-secondary dark:text-text-secondary-dark group-hover:text-text-primary'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Section / Bottom Action */}
      <div className="p-4 border-t border-gray-50 dark:border-gray-800/50 space-y-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
            {profileImage || user?.photoURL ? (
              <img src={profileImage || user?.photoURL || ''} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary font-bold text-lg">
                {user?.displayName?.charAt(0) || 'E'}
              </span>
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate">
              {user?.displayName || 'Erick'}
            </span>
            <span className="text-[11px] text-text-secondary dark:text-text-secondary-dark truncate">
              {user?.email || ''}
            </span>
          </div>
        </div>

        <button
          onClick={() => signOut()}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/15 transition-all duration-150"
        >
          <LogOut className="w-5 h-5" />
          <span>{t('Sair')}</span>
        </button>
      </div>
    </aside>
  );
};
