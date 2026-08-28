import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  parentId?: string; // For subcategories
  color?: string;
  icon?: string;
}

interface CategoryContextType {
  customCategories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_categories_v2';

export const CategoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customCategories, setCustomCategories] = useState<Category[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setCustomCategories(JSON.parse(stored));
    } else {
      // Default categories
      setCustomCategories([
        // Expense
        { id: '1', name: 'Alimentação', type: 'expense' },
        { id: '2', name: 'Casa', type: 'expense' },
        { id: '3', name: 'Educação', type: 'expense' },
        { id: '4', name: 'Lazer', type: 'expense' },
        { id: '5', name: 'Saúde', type: 'expense' },
        { id: '6', name: 'Compras', type: 'expense' },
        { id: '7', name: 'Transporte', type: 'expense' },
        { id: '8', name: 'Viagem', type: 'expense' },
        // Income
        { id: '9', name: 'Bonificação', type: 'income' },
        { id: '10', name: 'Salário', type: 'income' },
        { id: '11', name: 'Investimentos', type: 'income' },
        { id: '12', name: 'Freelance', type: 'income' },
        { id: '13', name: 'Presente', type: 'income' },
        { id: '14', name: 'Renda extra', type: 'income' },
        { id: '15', name: 'Transferência bancária', type: 'income' },
        { id: '16', name: 'Pix', type: 'income' },
        { id: '17', name: 'Outros', type: 'income' },
      ]);
    }
  }, []);

  useEffect(() => {
    if (customCategories.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customCategories));
    }
  }, [customCategories]);

  const addCategory = (cat: Omit<Category, 'id'>) => {
    const newCat = { ...cat, id: crypto.randomUUID() };
    setCustomCategories([...customCategories, newCat]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCustomCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCategory = (id: string) => {
    setCustomCategories(prev => prev.filter(c => c.id !== id));
  };

  return (
    <CategoryContext.Provider value={{ customCategories, addCategory, updateCategory, deleteCategory }}>
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategoryContext = () => {
  const context = useContext(CategoryContext);
  if (!context) throw new Error("useCategoryContext must be used within a CategoryProvider");
  return context;
};