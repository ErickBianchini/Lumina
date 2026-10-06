import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, PieChart, CreditCard, Building2, Bookmark, 
  Target, MessageSquare, Settings, LogOut, Plus, Sun, Moon, BarChart3, TrendingUp
} from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsAddMenuOpen } = useTransactions();
  const { user, signOut } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();
  const { profileImage } = useSettings();
  const { t } = useLanguage();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const menuItems = [
    { icon: Home, text: 'Início', path: '/' },
    { icon: PieChart, text: 'Atividade', path: '/activity' },
    { icon: CreditCard, text: 'Cartões', path: '/cards' },
    { icon: Building2, text: 'Contas', path: '/accounts' },
    { icon: Bookmark, text: 'Categorias', path: '/categories' },
    { icon: Target, text: 'Metas', path: '/goals' },
    { icon: BarChart3, text: 'Gráficos', path: '/charts' },
    { icon: TrendingUp, text: 'Desempenho', path: '/performance' },
    { icon: MessageSquare, text: 'Chat com IA', path: '/chat' },
    { icon: Settings, text: 'Configurações', path: '/settings' },
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-white dark:bg-zinc-950 border-r border-gray-100 dark:border-zinc-900 z-30 transition-all duration-200">
      {/* Brand Logo Header */}
      <div className="flex items-center gap-2 px-6 h-16 border-b border-gray-100 dark:border-zinc-900">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-black shadow-md shadow-primary/20">
          L
        </div>
        <span className="text-lg font-bold tracking-tight text-text-primary dark:text-text-primary-dark">
          Lumina Finance
        </span>
      </div>

      {/* User Profile Summary */}
      <div className="px-4 py-4 border-b border-gray-100 dark:border-zinc-900">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50/50 dark:bg-zinc-900/50 border border-gray-100/50 dark:border-zinc-900/50">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
            {profileImage || user?.photoURL ? (
              <img src={profileImage || user?.photoURL || ''} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary text-base font-bold">{user?.displayName?.charAt(0) || 'E'}</span>
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-text-secondary dark:text-text-secondary-dark leading-none mb-1">
              {t('Bem-vindo,')}
            </span>
            <span className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate leading-none">
              {user?.displayName?.split(' ')[0] || 'Erick'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-primary text-white shadow-sm shadow-primary/15'
                  : 'text-text-secondary dark:text-text-secondary-dark hover:bg-gray-50 dark:hover:bg-zinc-900 hover:text-text-primary dark:hover:text-text-primary-dark'
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-gray-400 dark:text-zinc-500'}`} />
              <span className="truncate">{t(item.text)}</span>
            </button>
          );
        })}
      </nav>

      {/* Action Area (Add Transaction & System Options) */}
      <div className="p-4 border-t border-gray-100 dark:border-zinc-900 space-y-3">
        {/* Quick Add Button */}
        <button
          onClick={() => setIsAddMenuOpen(true)}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150"
        >
          <Plus className="w-4 h-4" />
          <span>{t('Adicionar')}</span>
        </button>

        <div className="flex items-center justify-between pt-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-text-secondary dark:text-text-secondary-dark hover:bg-gray-50 dark:hover:bg-zinc-900 hover:text-text-primary dark:hover:text-text-primary-dark transition-all duration-150"
            title={isDark ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-150 flex items-center gap-1 text-sm font-medium"
            title="Sair"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden xl:inline">{t('Sair')}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
