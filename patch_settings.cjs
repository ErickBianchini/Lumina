const fs = require('fs');
const file = 'context/SettingsContext.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';/,
  `import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';\nimport { doc, onSnapshot, setDoc } from 'firebase/firestore';\nimport { db } from '../utils/firebase';\nimport { useAuth } from './AuthContext';`
);

content = content.replace(
  /const \[isLoaded, setIsLoaded\] = useState\(false\);/,
  `const [isLoaded, setIsLoaded] = useState(false);\n  const { user } = useAuth();`
);

const loadEffect = `  // Load settings
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.showExpenseChart !== undefined) setShowExpenseChart(parsed.showExpenseChart);
        if (parsed.showCreditCards !== undefined) setShowCreditCards(parsed.showCreditCards);
        if (parsed.showTransactionSummary !== undefined) setShowTransactionSummary(parsed.showTransactionSummary);
        if (parsed.profileImage !== undefined) setProfileImage(parsed.profileImage);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    
    if (user) {
      const unsub = onSnapshot(doc(db, \`users/\${user.uid}/settings/main\`), (docSnap) => {
        if (docSnap.exists()) {
          const parsed = docSnap.data();
          if (parsed.showExpenseChart !== undefined) setShowExpenseChart(parsed.showExpenseChart);
          if (parsed.showCreditCards !== undefined) setShowCreditCards(parsed.showCreditCards);
          if (parsed.showTransactionSummary !== undefined) setShowTransactionSummary(parsed.showTransactionSummary);
          if (parsed.profileImage !== undefined) setProfileImage(parsed.profileImage);
        } else if (stored && !localStorage.getItem(STORAGE_KEY + '_migrated_' + user.uid)) {
          // migrate
          const parsed = JSON.parse(stored);
          setDoc(doc(db, \`users/\${user.uid}/settings/main\`), parsed).then(() => {
             localStorage.setItem(STORAGE_KEY + '_migrated_' + user.uid, 'true');
          });
        } else {
          localStorage.setItem(STORAGE_KEY + '_migrated_' + user.uid, 'true');
        }
      });
      setIsLoaded(true);
      return () => unsub();
    }
    setIsLoaded(true);
  }, [user]);`;

content = content.replace(
  /\/\/ Load settings[\s\S]*?\}, \[\]\);/,
  loadEffect
);

const saveEffect = `  // Save settings
  useEffect(() => {
    if (!isLoaded) return;
    const settings = {
      showExpenseChart,
      showCreditCards,
      showTransactionSummary,
      profileImage
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      // Fallback
    }
    if (user) {
      setDoc(doc(db, \`users/\${user.uid}/settings/main\`), settings, { merge: true }).catch(e => {
        if (e.code === 'resource-exhausted') {
           console.warn('Document too large');
           setDoc(doc(db, \`users/\${user.uid}/settings/main\`), { ...settings, profileImage: null }, { merge: true });
        }
      });
    }
  }, [showExpenseChart, showCreditCards, showTransactionSummary, profileImage, isLoaded, user]);`;

content = content.replace(
  /\/\/ Save settings[\s\S]*?isLoaded\]\);/,
  saveEffect
);

fs.writeFileSync(file, content);
