import React, { createContext, useContext, ReactNode } from 'react';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';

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
  const { data: parcels, add, update, remove } = useFirestoreCollection<Parcel>('parcels', STORAGE_KEY);

  const addParcel = async (data: Omit<Parcel, 'id' | 'createdAt' | 'totalValue'>) => {
    const newParcel: Parcel = {
      ...data,
      id: crypto.randomUUID(),
      totalValue: data.installmentValue * data.totalInstallments,
      createdAt: new Date().toISOString()
    };
    await add(newParcel);
  };

  const deleteParcel = async (id: string) => {
    await remove(id);
  };

  const payInstallment = async (id: string) => {
    const p = parcels.find(parcel => parcel.id === id);
    if (p && p.paidInstallments < p.totalInstallments) {
      await update({ ...p, paidInstallments: p.paidInstallments + 1 });
    }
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
