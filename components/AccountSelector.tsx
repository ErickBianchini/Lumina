import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAccounts } from "../context/AccountContext";

interface AccountSelectorProps {
  currentAccountId: string;
}

const AccountSelector: React.FC<AccountSelectorProps> = ({ currentAccountId }) => {
  const { accounts } = useAccounts();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentAccount = accounts.find(a => a.id === currentAccountId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (accountId: string) => {
    navigate(`/accounts/${accountId}`);
    setIsOpen(false);
  };

  if (!currentAccount) return null;

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-white/5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
      >
        <span className="font-semibold text-text-primary dark:text-text-primary-dark">
          {currentAccount.name}
        </span>
        <ChevronDown size={16} className={`text-text-secondary dark:text-text-secondary-dark transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-30 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto no-scrollbar">
            {accounts.map(account => (
              <button
                key={account.id}
                onClick={() => handleSelect(account.id)}
                className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center gap-3 ${
                  account.id === currentAccountId ? 'bg-primary/5 text-primary' : 'text-text-primary dark:text-text-primary-dark'
                }`}
              >
                <div 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: account.color || '#9ca3af' }}
                />
                {account.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountSelector;