
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

type ToastType = 'success' | 'error';

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [message, setMessage] = useState<string | null>(null);
  const [type, setType] = useState<ToastType>('success');
  const [isVisible, setIsVisible] = useState(false);

  const showToast = (msg: string, t: ToastType = 'success') => {
    setMessage(msg);
    setType(t);
    setIsVisible(true);
  };

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000); // Hide after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  // Handle animation out
  useEffect(() => {
    if (!isVisible) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 300); // Wait for fade out animation
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Component Rendered Globally */}
      {message && (
        <div 
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-6 py-3 rounded-full shadow-xl border transition-all duration-300 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          } ${
            type === 'success' 
              ? 'bg-white dark:bg-gray-800 border-green-100 dark:border-green-900/30 text-green-700 dark:text-green-400' 
              : 'bg-white dark:bg-gray-800 border-red-100 dark:border-red-900/30 text-red-700 dark:text-red-400'
          }`}
        >
          {type === 'success' ? (
            <CheckCircle className="w-5 h-5" strokeWidth={2.5} />
          ) : (
            <AlertCircle className="w-5 h-5" strokeWidth={2.5} />
          )}
          <span className="font-semibold text-sm whitespace-nowrap">{message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};
