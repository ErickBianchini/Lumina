import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Goal {
  id: number;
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
  updateGoal: (id: number, updates: Partial<Goal>) => void;
  deleteGoal: (id: number) => void;
}

const GoalContext = createContext<GoalContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_finance_goals';

export const GoalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [goals, setGoals] = useState<Goal[]>([]);

  // Load from local storage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setGoals(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse goals", e);
        // Initial dummy data
        setGoals([
          {
            id: 1,
            title: "Viagem para Europa",
            targetValue: 15000,
            currentValue: 3200,
            category: "Viagem",
            targetDate: "2024-12-31",
            image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            title: "MacBook Pro",
            targetValue: 12000,
            currentValue: 8500,
            category: "Eletrônicos",
            targetDate: "2024-06-30",
            image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            createdAt: new Date().toISOString()
          }
        ]);
      }
    } else {
       // Initial dummy data if storage is empty
        setGoals([
          {
            id: 1,
            title: "Viagem para Europa",
            targetValue: 15000,
            currentValue: 3200,
            category: "Viagem",
            targetDate: "2024-12-31",
            image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            title: "Reserva de Emergência",
            targetValue: 20000,
            currentValue: 5000,
            category: "Investimento",
            targetDate: "2024-12-31",
            image: null,
            createdAt: new Date().toISOString()
          }
        ]);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    if (goals.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    }
  }, [goals]);

  const addGoal = (newGoalData: Omit<Goal, 'id' | 'createdAt' | 'currentValue'>) => {
    const newGoal: Goal = {
      ...newGoalData,
      id: Date.now(),
      currentValue: 0,
      createdAt: new Date().toISOString()
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const updateGoal = (id: number, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  };

  const deleteGoal = (id: number) => {
    setGoals(prev => prev.filter(g => g.id !== id));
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