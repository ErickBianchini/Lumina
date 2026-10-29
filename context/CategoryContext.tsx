import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';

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
  restoreDefaultCategories: () => Promise<void>;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export const CATEGORIES_STORAGE_KEY = 'lumina_categories_v2';

export const defaultCategories: Category[] = [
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
];

const DEFAULT_CATEGORY_IDS = new Set(defaultCategories.map(c => c.id));

export const isDefaultCategory = (cat: Category | string): boolean => {
  const id = typeof cat === 'string' ? cat : cat.id;
  return DEFAULT_CATEGORY_IDS.has(id);
};

export const CategoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { data: customCategories, add, update, remove } = useFirestoreCollection<Category>('categories', CATEGORIES_STORAGE_KEY, () => defaultCategories);

  const addCategory = async (cat: Omit<Category, 'id'>) => {
    const newCat = { ...cat, id: crypto.randomUUID() };
    await add(newCat);
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    const cat = customCategories.find(c => c.id === id);
    if (cat) {
      await update({ ...cat, ...updates });
    }
  };

  const deleteCategory = async (id: string) => {
    if (DEFAULT_CATEGORY_IDS.has(id)) return;
    await remove(id);
  };

  const restoreDefaultCategories = async () => {
    for (const defCat of defaultCategories) {
      const existing = customCategories.find(c => c.id === defCat.id);
      if (existing) {
        await update(defCat);
      } else {
        await add(defCat);
      }
    }
  };

  return (
    <CategoryContext.Provider value={{ customCategories, addCategory, updateCategory, deleteCategory, restoreDefaultCategories }}>
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategoryContext = () => {
  const context = useContext(CategoryContext);
  if (!context) throw new Error("useCategoryContext must be used within a CategoryProvider");
  return context;
};