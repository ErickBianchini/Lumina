const fs = require('fs');
const file = 'hooks/useTransactions.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';/,
  `import React, { createContext, useContext, useState, ReactNode } from 'react';\nimport { useFirestoreCollection } from './useFirestoreCollection';`
);

content = content.replace(
  /const \[allTransactions, setAllTransactions\] = useState<Transaction\[\]>\(\(\) => {[\s\S]*?}\);[\s\S]*?useEffect\(\(\) => {[\s\S]*?}, \[allTransactions\]\);/,
  `const { data: allTransactions, add, update, remove } = useFirestoreCollection<Transaction>('transactions', STORAGE_KEY);`
);

content = content.replace(
  /const handleAddTransaction = \(t: Omit<Transaction, 'id'>\) => {[\s\S]*?setAllTransactions\(prev => \[\.\.\.prev, \.\.\.generatedTransactions\]\);[\s\S]*?};/,
  `const handleAddTransaction = async (t: Omit<Transaction, 'id'>) => {\n    const isInstallment = t.type === TransactionType.CREDIT_CARD_EXPENSE && t.recurrence === 'monthly' && t.recurrenceCount && t.recurrenceCount > 1;\n    \n    const newTransaction: Transaction = { \n      ...t, \n      id: crypto.randomUUID(),\n      createdAt: new Date().toISOString()\n    };\n    \n    const generatedTransactions: Transaction[] = [newTransaction];\n    \n    if (isInstallment && t.recurrenceCount) {\n      const baseDate = parseISO(t.date);\n      for (let i = 1; i < t.recurrenceCount; i++) {\n        let nextDate = addMonths(baseDate, i);\n        let nextInvoiceMonth = t.invoiceMonth;\n        \n        if (t.type === TransactionType.CREDIT_CARD_EXPENSE && t.invoiceMonth && t.recurrence === 'monthly') {\n          const invoiceDate = parseISO(t.invoiceMonth + '-01');\n          nextInvoiceMonth = format(addMonths(invoiceDate, i), 'yyyy-MM');\n        }\n        \n        generatedTransactions.push({\n          ...newTransaction,\n          id: crypto.randomUUID(),\n          date: format(nextDate, 'yyyy-MM-dd'),\n          invoiceMonth: nextInvoiceMonth,\n          description: \`\${t.description} (\${i + 1}/\${t.recurrenceCount})\`\n        });\n      }\n      // Update first transaction description\n      generatedTransactions[0].description = \`\${t.description} (1/\${t.recurrenceCount})\`;\n    }\n    \n    for (const trans of generatedTransactions) {\n      await add(trans);\n    }\n    setTransactionType(null);\n    setEditingTransaction(undefined);\n  };`
);

content = content.replace(
  /const handleEditTransaction = \(updatedT: Transaction\) => {\n    setAllTransactions\(prev => prev.map\(t => t.id === updatedT.id \? updatedT : t\)\);\n    setTransactionType\(null\);\n    setEditingTransaction\(undefined\);\n  };/,
  `const handleEditTransaction = async (updatedT: Transaction) => {\n    await update(updatedT);\n    setTransactionType(null);\n    setEditingTransaction(undefined);\n  };`
);

content = content.replace(
  /const handleDeleteTransaction = \(id: string\) => {\n    setAllTransactions\(prev => prev.filter\(t => t.id !== id\)\);\n  };/,
  `const handleDeleteTransaction = async (id: string) => {\n    await remove(id);\n  };`
);

fs.writeFileSync(file, content);
