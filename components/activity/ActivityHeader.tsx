import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Activity as ActivityIcon, ListFilter, Check, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { MonthBalance } from '../../types';
import MonthSelector from './MonthSelector';
import { useCategoryContext } from '../../context/CategoryContext';
import { getCategoryColor, renderCategoryIcon, getCategoryIconName } from '../../utils/transactionUtils';

interface ActivityHeaderProps {
  currentDate: Date;
  monthlyBalance: MonthBalance;
  totalBalance: number;
  balanceLabel?: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectMonth: (date: Date) => void;
  onFilterChange: (filter: string) => void;
  currentFilter: string;
}

const ActivityHeader: React.FC<ActivityHeaderProps> = ({
  currentDate,
  monthlyBalance,
  totalBalance,
  balanceLabel = "Saldo total",
  onPreviousMonth,
  onNextMonth,
  onSelectMonth,
  onFilterChange,
  currentFilter
}) => {
  const { customCategories } = useCategoryContext();
  const defaultFilters = ['Atividade', 'Receitas', 'Despesas', 'Transferências'];
  
  const [showGeneralFilters, setShowGeneralFilters] = useState(false);
  const [showCategoryFilters, setShowCategoryFilters] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setShowGeneralFilters(false);
        setShowCategoryFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const extractColor = (twClasses: string) => {
    const match = twClasses.match(/text-([a-z]+)-600/);
    if (match) return `bg-${match[1]}-500`;
    return 'bg-gray-500';
  };

  const getGeneralFilterIcon = (filter: string) => {
    switch (filter) {
      case 'Atividade': return <ActivityIcon size={16} className="text-primary" />;
      case 'Receitas': return <TrendingUp size={16} className="text-green-500" />;
      case 'Despesas': return <TrendingDown size={16} className="text-red-500" />;
      case 'Transferências': return <ArrowRightLeft size={16} className="text-blue-500" />;
      default: return null;
    }
  };


  // Determine if the current filter is a category or a general type
  const isCategoryFilter = !defaultFilters.includes(currentFilter);
  
  // Title displayed on the left.
  const displayTitle = isCategoryFilter ? 'Atividade' : currentFilter;

  const handleGeneralSelect = (filter: string) => {
    onFilterChange(filter);
    setShowGeneralFilters(false);
  };

  const handleCategorySelect = (category: string) => {
    onFilterChange(category);
    setShowCategoryFilters(false);
  };

  return (
    <div className="pt-6 pb-6 space-y-6">
      {/* Header Row with Split Filters */}
      <div ref={headerRef} className="flex justify-between items-center px-2 relative z-40">
        
        {/* Left: General Filters */}
        <div className="relative">
          <button 
            onClick={() => {
                setShowGeneralFilters(!showGeneralFilters);
                setShowCategoryFilters(false);
            }}
            className="flex items-center gap-2 text-text-primary dark:text-text-primary-dark focus:outline-none group"
          >
            <ActivityIcon size={20} className={`${!isCategoryFilter ? 'text-primary' : 'text-text-primary dark:text-text-primary-dark'}`} />
            
            <span className="text-lg font-medium text-text-primary dark:text-text-primary-dark truncate max-w-[180px]">
                {displayTitle}
            </span>
            <ChevronDown size={16} className={`text-text-secondary dark:text-text-secondary-dark transition-transform duration-200 ${showGeneralFilters ? 'rotate-180' : ''}`} />
          </button>

          {showGeneralFilters && (
            <div className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              <div className="py-2">
                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Filtro Geral</div>
                {defaultFilters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => handleGeneralSelect(filter)}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center justify-between ${
                      currentFilter === filter 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {getGeneralFilterIcon(filter)}
                      <span>{filter}</span>
                    </div>
                    {currentFilter === filter && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Category Filters */}
        <div className="relative">
            <button
                onClick={() => {
                    setShowCategoryFilters(!showCategoryFilters);
                    setShowGeneralFilters(false);
                }}
                className={`transition-all duration-200 focus:outline-none ${
                    isCategoryFilter 
                        ? 'text-primary' 
                        : 'text-text-primary dark:text-text-primary-dark hover:opacity-70'
                }`}
                aria-label="Filtrar por categoria"
            >
                <ListFilter size={22} />
                {isCategoryFilter && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 border-2 border-background dark:border-background-dark rounded-full"></span>
                )}
            </button>

            {showCategoryFilters && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50 flex flex-col max-h-80">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-white/5">
                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Filtrar por Categoria</span>
                    </div>
                    <div className="overflow-y-auto py-2">
                        <button
                            onClick={() => handleGeneralSelect('Atividade')} // Reset to All/General
                            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                                currentFilter === 'Atividade'
                                ? 'text-primary font-medium' 
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                            }`}
                        >
                            Todas as categorias
                        </button>
                        
                        {customCategories.length > 0 ? (
                            customCategories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => handleCategorySelect(cat.name)}
                                className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center justify-between ${
                                currentFilter === cat.name 
                                    ? 'bg-primary/10 text-primary font-medium' 
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                                }`}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div 
                                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${!cat.color ? getCategoryColor(cat.name) : ''}`}
                                      style={cat.color ? { backgroundColor: `${cat.color}33`, color: cat.color } : undefined}
                                    >
                                      {cat.icon
                                        ? renderCategoryIcon(cat.icon, '', 14)
                                        : renderCategoryIcon(getCategoryIconName(cat.name), '', 14)}
                                    </div>
                                    <span className="truncate">{cat.name}</span>
                                </div>
                                {currentFilter === cat.name && <Check size={16} />}
                            </button>
                            ))
                        ) : (
                            <div className="px-4 py-4 text-center text-sm text-gray-400">
                                Nenhuma categoria criada
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

      </div>

      {/* Month Navigation */}
      <div className="z-30 relative">
        <MonthSelector 
            currentDate={currentDate}
            onPreviousMonth={onPreviousMonth}
            onNextMonth={onNextMonth}
            onSelectMonth={onSelectMonth}
        />
      </div>

      {/* Balance Card */}
      <div className="bg-white dark:bg-white/5 rounded-xl shadow-sm p-6 flex justify-between items-center">
        <div className="space-y-1">
          <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
            {balanceLabel}
          </span>
          <h3 className={`text-xl font-bold ${totalBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalBalance)}
          </h3>
        </div>
        <div className="space-y-1 text-right">
          <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
            Balance mensal
          </span>
          <h3 className={`text-xl font-bold ${monthlyBalance.total >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(monthlyBalance.total)}
          </h3>
        </div>
      </div>
    </div>
  );
};

export default ActivityHeader;