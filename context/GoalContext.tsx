import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';

export interface Goal {
  id: string; // Changed to string for Firestore
  title: string;
  targetValue: number;
  currentValue: number;
  category: string;
  targetDate: string;
  image: string | null;
  createdAt: string; // ISO string
}

interface GoalContextType {
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'currentValue'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
}

const GoalContext = createContext<GoalContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_finance_goals_v3';

export const GoalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { data: goals, add, update, remove } = useFirestoreCollection<Goal>('goals', STORAGE_KEY);

  const addGoal = async (newGoalData: Omit<Goal, 'id' | 'createdAt' | 'currentValue'>) => {
    const newGoal: Goal = {
      ...newGoalData,
      id: crypto.randomUUID(),
      currentValue: 0,
      createdAt: new Date().toISOString()
    };
    await add(newGoal);
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const goal = goals.find(g => g.id === id);
    if (goal) {
      await update({ ...goal, ...updates });
    }
  };

  const deleteGoal = async (id: string) => {
    await remove(id);
  };

  return (
    <GoalContext.Provider value={{ goals, addGoal, updateGoal, deleteGoal }}>
      {children}
    </GoalContext.Provider>
  );
};

export const useGoals = () => {
  const context = useContext(GoalContext);
  if (!context) throw new Error("useGoals must be used within a GoalProvider");
  return context;
};
