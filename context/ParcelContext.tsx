
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Parcel {
  id: string;
  title: string;
  totalInstallments: number; // Quantidade total (ex: 12)
  paidInstallments: number; // Quantas já pagou (ex: 3)
  installmentValue: number; // Valor de cada parcela
  totalValue: number; // Valor total do produto
  createdAt: string;
}

interface ParcelContextType {
  parcels: Parcel[];
  addParcel: (data: Omit<Parcel, 'id' | 'createdAt' | 'totalValue'>) => void;
  deleteParcel: (id: string) => void;
  payInstallment: (id: string) => void;
  getRemainingTotal: () => number;
}

const ParcelContext = createContext<ParcelContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_parcels_tracker_v3';

export const ParcelProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [parcels, setParcels] = useState<Parcel[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setParcels(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse parcels", e);
        setParcels([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parcels));
  }, [parcels]);

  const addParcel = (data: Omit<Parcel, 'id' | 'createdAt' | 'totalValue'>) => {
    const newParcel: Parcel = {
      ...data,
      id: crypto.randomUUID(),
      totalValue: data.installmentValue * data.totalInstallments,
      createdAt: new Date().toISOString()
    };
    setParcels(prev => [newParcel, ...prev]);
  };

  const deleteParcel = (id: string) => {
    setParcels(prev => prev.filter(p => p.id !== id));
  };

  const payInstallment = (id: string) => {
    setParcels(prev => prev.map(p => {
      if (p.id === id && p.paidInstallments < p.totalInstallments) {
        return { ...p, paidInstallments: p.paidInstallments + 1 };
      }
      return p;
    }));
  };

  const getRemainingTotal = () => {
    return parcels.reduce((acc, curr) => {
      const remainingCount = curr.totalInstallments - curr.paidInstallments;
      return acc + (remainingCount * curr.installmentValue);
    }, 0);
  };

  return (
    <ParcelContext.Provider value={{ parcels, addParcel, deleteParcel, payInstallment, getRemainingTotal }}>
      {children}
    </ParcelContext.Provider>
  );
};

export const useParcelContext = () => {
  const context = useContext(ParcelContext);
  if (!context) throw new Error("useParcelContext must be used within a ParcelProvider");
  return context;
};
