const fs = require('fs');
const path = require('path');

function patchCreditCard() {
  const file = 'context/CreditCardContext.tsx';
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';/,
    `import React, { createContext, useContext, ReactNode } from 'react';\nimport { useFirestoreCollection } from '../hooks/useFirestoreCollection';`
  );
  content = content.replace(
    /const \[creditCards, setCreditCards\] = useState<CreditCard\[\]>\(\(\) => {[\s\S]*?}\);[\s\S]*?useEffect\(\(\) => {[\s\S]*?}, \[creditCards\]\);/,
    `const { data: creditCards, add, update, remove } = useFirestoreCollection<CreditCard>('creditCards', STORAGE_KEY);`
  );
  content = content.replace(
    /const addCreditCard = \(card: Omit<CreditCard, 'id' | 'createdAt'>\) => {[\s\S]*?setCreditCards\(\[\.\.\.creditCards, newCard\]\);\n  };/,
    `const addCreditCard = async (card: Omit<CreditCard, 'id' | 'createdAt'>) => {\n    const newCard = {\n      ...card,\n      id: crypto.randomUUID(),\n      createdAt: new Date().toISOString()\n    };\n    await add(newCard);\n  };`
  );
  content = content.replace(
    /const updateCreditCard = \(id: string, updates: Partial<CreditCard>\) => {[\s\S]*?}\);[\s\S]*?};/,
    `const updateCreditCard = async (id: string, updates: Partial<CreditCard>) => {\n    const card = creditCards.find(c => c.id === id);\n    if (card) {\n      await update({ ...card, ...updates });\n    }\n  };`
  );
  content = content.replace(
    /const deleteCreditCard = \(id: string\) => {[\s\S]*?};/,
    `const deleteCreditCard = async (id: string) => {\n    await remove(id);\n  };`
  );
  fs.writeFileSync(file, content);
}

function patchGoal() {
  const file = 'context/GoalContext.tsx';
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';/,
    `import React, { createContext, useContext, ReactNode } from 'react';\nimport { useFirestoreCollection } from '../hooks/useFirestoreCollection';`
  );
  content = content.replace(
    /const \[goals, setGoals\] = useState<Goal\[\]>\(\(\) => {[\s\S]*?}\);[\s\S]*?useEffect\(\(\) => {[\s\S]*?}, \[goals\]\);/,
    `const { data: goals, add, update, remove } = useFirestoreCollection<Goal>('goals', STORAGE_KEY);`
  );
  content = content.replace(
    /const addGoal = \(goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>\) => {[\s\S]*?setGoals\(\[\.\.\.goals, newGoal\]\);\n  };/,
    `const addGoal = async (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => {\n    const newGoal: Goal = {\n      ...goal,\n      id: crypto.randomUUID(),\n      createdAt: new Date().toISOString(),\n      updatedAt: new Date().toISOString()\n    };\n    await add(newGoal);\n  };`
  );
  content = content.replace(
    /const updateGoal = \(id: string, updates: Partial<Goal>\) => {[\s\S]*?}\);[\s\S]*?};/,
    `const updateGoal = async (id: string, updates: Partial<Goal>) => {\n    const goal = goals.find(g => g.id === id);\n    if (goal) {\n      await update({ ...goal, ...updates, updatedAt: new Date().toISOString() });\n    }\n  };`
  );
  content = content.replace(
    /const deleteGoal = \(id: string\) => {[\s\S]*?};/,
    `const deleteGoal = async (id: string) => {\n    await remove(id);\n  };`
  );
  content = content.replace(
    /const addFunds = \(id: string, amount: number\) => {[\s\S]*?}\);[\s\S]*?};/,
    `const addFunds = async (id: string, amount: number) => {\n    const goal = goals.find(g => g.id === id);\n    if (goal) {\n      await update({ ...goal, currentAmount: goal.currentAmount + amount, updatedAt: new Date().toISOString() });\n    }\n  };`
  );
  fs.writeFileSync(file, content);
}

function patchParcel() {
  const file = 'context/ParcelContext.tsx';
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';/,
    `import React, { createContext, useContext, ReactNode } from 'react';\nimport { useFirestoreCollection } from '../hooks/useFirestoreCollection';`
  );
  content = content.replace(
    /const \[parcels, setParcels\] = useState<Parcel\[\]>\(\(\) => {[\s\S]*?}\);[\s\S]*?useEffect\(\(\) => {[\s\S]*?}, \[parcels\]\);/,
    `const { data: parcels, add, update, remove } = useFirestoreCollection<Parcel>('parcels', STORAGE_KEY);`
  );
  content = content.replace(
    /const addParcel = \(parcel: Omit<Parcel, 'id' | 'createdAt'>\) => {[\s\S]*?setParcels\(\[\.\.\.parcels, newParcel\]\);\n  };/,
    `const addParcel = async (parcel: Omit<Parcel, 'id' | 'createdAt'>) => {\n    const newParcel: Parcel = {\n      ...parcel,\n      id: crypto.randomUUID(),\n      createdAt: new Date().toISOString()\n    };\n    await add(newParcel);\n  };`
  );
  content = content.replace(
    /const updateParcel = \(id: string, updates: Partial<Parcel>\) => {[\s\S]*?}\);[\s\S]*?};/,
    `const updateParcel = async (id: string, updates: Partial<Parcel>) => {\n    const parcel = parcels.find(p => p.id === id);\n    if (parcel) {\n      await update({ ...parcel, ...updates });\n    }\n  };`
  );
  content = content.replace(
    /const deleteParcel = \(id: string\) => {[\s\S]*?};/,
    `const deleteParcel = async (id: string) => {\n    await remove(id);\n  };`
  );
  fs.writeFileSync(file, content);
}

patchCreditCard();
patchGoal();
patchParcel();
