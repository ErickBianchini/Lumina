import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, setMonth, setYear, getYear, getMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MonthSelectorProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectMonth?: (date: Date) => void;
}

const MonthSelector: React.FC<MonthSelectorProps> = ({
  currentDate,
  onPreviousMonth,
  onNextMonth,
  onSelectMonth
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(getYear(currentDate));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setViewYear(getYear(currentDate));
    }
  }, [isOpen, currentDate]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleYearPrev = () => setViewYear(prev => prev - 1);
  const handleYearNext = () => setViewYear(prev => prev + 1);

  const handleMonthSelect = (monthIndex: number) => {
    if (onSelectMonth) {
      const newDate = setMonth(setYear(currentDate, viewYear), monthIndex);
      onSelectMonth(newDate);
    }
    setIsOpen(false);
  };

  const handleCurrentMonth = () => {
    if (onSelectMonth) {
      onSelectMonth(new Date());
    }
    setIsOpen(false);
  };

  const months = [
    'JAN.', 'FEV.', 'MAR.', 'ABR.', 
    'MAI.', 'JUN.', 'JUL.', 'AGO.', 
    'SET.', 'OUT.', 'NOV.', 'DEZ.'
  ];

  return (
    <div ref={containerRef} className="relative z-30">
      {/* Selector Bar */}
      <div className={`bg-white dark:bg-white/5 rounded-xl shadow-sm p-1 flex items-center justify-between border border-gray-100 dark:border-gray-800 transition-opacity duration-200 ${isOpen ? 'invisible' : 'visible'}`}>
        <button 
          onClick={onPreviousMonth}
          className="p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/10 text-gray-400 dark:text-gray-500 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        
        <button 
          onClick={() => setIsOpen(true)}
          className="flex-1 text-center font-medium capitalize text-text-primary dark:text-text-primary-dark py-2 text-base"
        >
          {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
        </button>

        <button 
          onClick={onNextMonth}
          className="p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/10 text-gray-400 dark:text-gray-500 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Dropdown / Modal Overlay */}
      {isOpen && (
        <div className="absolute top-0 left-0 w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 p-4 animate-in fade-in zoom-in-95 duration-200 z-40">
           {/* Header: Year Selector */}
           <div className="flex items-center justify-between mb-4">
              <button 
                onClick={handleYearPrev}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary dark:text-text-secondary-dark"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-lg font-bold text-text-primary dark:text-text-primary-dark">
                {viewYear}
              </span>
              <button 
                onClick={handleYearNext}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-secondary dark:text-text-secondary-dark"
              >
                <ChevronRight size={20} />
              </button>
           </div>

           {/* Grid: Months */}
           <div className="grid grid-cols-3 gap-y-4 gap-x-2 mb-6">
              {months.map((month, idx) => {
                const isSelected = getYear(currentDate) === viewYear && getMonth(currentDate) === idx;
                return (
                  <button
                    key={month}
                    onClick={() => handleMonthSelect(idx)}
                    className={`py-3 px-1 text-sm font-semibold rounded-lg transition-colors uppercase tracking-wide ${
                      isSelected 
                        ? 'bg-primary text-white shadow-md' 
                        : 'text-text-secondary dark:text-text-secondary-dark hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    {month}
                  </button>
                );
              })}
           </div>

           {/* Footer: Actions */}
           <div className="flex justify-between items-center px-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => setIsOpen(false)}
                className="text-primary text-sm font-semibold hover:opacity-80 py-2"
              >
                CANCELAR
              </button>
              <button 
                onClick={handleCurrentMonth}
                className="text-primary text-sm font-semibold hover:opacity-80 py-2"
              >
                MÊS ATUAL
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default MonthSelector;