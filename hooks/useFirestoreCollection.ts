import { useState, useEffect } from 'react';
import { collection, doc, onSnapshot, writeBatch, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../context/AuthContext';

// Helper to remove any undefined values before sending to Firestore
function sanitizeForFirestore<T>(data: T): Record<string, any> {
  return JSON.parse(JSON.stringify(data));
}

export function useFirestoreCollection<T extends { id: string }>(
  collectionName: string,
  storageKey: string,
  initialDataFn?: () => T[]
) {
  const { user } = useAuth();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // Logged out / local mode
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setData(parsed);
          } else if (initialDataFn) {
            const initial = initialDataFn();
            setData(initial);
            localStorage.setItem(storageKey, JSON.stringify(initial));
          } else {
            setData([]);
          }
        } catch (e) {
          if (initialDataFn) {
            const initial = initialDataFn();
            setData(initial);
            localStorage.setItem(storageKey, JSON.stringify(initial));
          }
        }
      } else if (initialDataFn) {
        const initial = initialDataFn();
        setData(initial);
        localStorage.setItem(storageKey, JSON.stringify(initial));
      }
      setLoading(false);
      return;
    }

    const path = `users/${user.uid}/${collectionName}`;
    const colRef = collection(db, path);

    const unsubscribe = onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial data if remote collection is empty
        let itemsToMigrate: T[] = [];
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              itemsToMigrate = parsed;
            }
          } catch(e) {}
        }
        if (itemsToMigrate.length === 0 && initialDataFn) {
          itemsToMigrate = initialDataFn();
        }

        if (itemsToMigrate.length > 0) {
          const batch = writeBatch(db);
          itemsToMigrate.forEach(item => {
            const itemId = String(item.id || crypto.randomUUID());
            const docRef = doc(db, path, itemId);
            batch.set(docRef, sanitizeForFirestore({ ...item, id: itemId }));
          });
          try {
            await batch.commit();
            localStorage.setItem(`${storageKey}_migrated_${user.uid}`, 'true');
            setData(itemsToMigrate);
            localStorage.setItem(storageKey, JSON.stringify(itemsToMigrate));
            setLoading(false);
            return;
          } catch(e) { console.error("Migration error:", e); }
        } else {
          localStorage.setItem(`${storageKey}_migrated_${user.uid}`, 'true');
        }
      }

      const items = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as T));
      setData(items);
      // Save locally as backup
      localStorage.setItem(storageKey, JSON.stringify(items));
      setLoading(false);
    }, (error) => {
      console.error("Firestore snapshot error for", collectionName, error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, collectionName, storageKey]);

  const add = async (item: T) => {
    const itemId = String(item.id || crypto.randomUUID());
    const newItem = { ...item, id: itemId };
    
    // Always update local state immediately for responsive UI
    setData(prev => {
      const exists = prev.some(i => i.id === itemId);
      const next = exists ? prev.map(i => i.id === itemId ? newItem : i) : [...prev, newItem];
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });

    if (user) {
      try {
        const sanitized = sanitizeForFirestore(newItem);
        await setDoc(doc(db, `users/${user.uid}/${collectionName}`, itemId), sanitized);
      } catch (err) {
        console.error(`Error writing to ${collectionName} in Firestore:`, err);
        throw err;
      }
    }
  };

  const update = async (item: T) => {
    const itemId = String(item.id);
    
    // Update local state immediately
    setData(prev => {
      const next = prev.map(i => String(i.id) === itemId ? item : i);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });

    if (user) {
      try {
        const sanitized = sanitizeForFirestore(item);
        await setDoc(doc(db, `users/${user.uid}/${collectionName}`, itemId), sanitized);
      } catch (err) {
        console.error(`Error updating ${collectionName} in Firestore:`, err);
        throw err;
      }
    }
  };

  const remove = async (id: string) => {
    const itemId = String(id);
    
    // Update local state immediately
    setData(prev => {
      const next = prev.filter(i => String(i.id) !== itemId);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });

    if (user) {
      try {
        await deleteDoc(doc(db, `users/${user.uid}/${collectionName}`, itemId));
      } catch (err) {
        console.error(`Error deleting from ${collectionName} in Firestore:`, err);
        throw err;
      }
    }
  };

  return { data, add, update, remove, loading };
}
