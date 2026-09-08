import { useState, useEffect } from 'react';
import { collection, doc, onSnapshot, writeBatch, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../context/AuthContext';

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
      // Offline / logged out, maybe load from local storage
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try { setData(JSON.parse(stored)); } catch (e) {}
      } else if (initialDataFn) {
        setData(initialDataFn());
      }
      setLoading(false);
      return;
    }

    const path = `users/${user.uid}/${collectionName}`;
    const colRef = collection(db, path);

    const unsubscribe = onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty && !localStorage.getItem(`${storageKey}_migrated_${user.uid}`)) {
        // Migrate data
        const stored = localStorage.getItem(storageKey);
        let itemsToMigrate: T[] = [];
        if (stored) {
          try { itemsToMigrate = JSON.parse(stored); } catch(e) {}
        } else if (initialDataFn) {
          itemsToMigrate = initialDataFn();
        }

        if (itemsToMigrate.length > 0) {
          const batch = writeBatch(db);
          itemsToMigrate.forEach(item => {
            const itemId = String(item.id || crypto.randomUUID());
            const docRef = doc(db, path, itemId);
            batch.set(docRef, { ...item, id: itemId });
          });
          try {
            await batch.commit();
            localStorage.setItem(`${storageKey}_migrated_${user.uid}`, 'true');
          } catch(e) { console.error("Migration error:", e); }
        } else {
            localStorage.setItem(`${storageKey}_migrated_${user.uid}`, 'true');
        }
      }

      const items = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as T));
      setData(items);
      // Save locally as backup for fast load
      localStorage.setItem(storageKey, JSON.stringify(items));
      setLoading(false);
    }, (error) => {
      console.error("Firestore error for", collectionName, error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, collectionName, storageKey]);

  const add = async (item: T) => {
    if (user) {
      const itemId = String(item.id || crypto.randomUUID());
      await setDoc(doc(db, `users/${user.uid}/${collectionName}`, itemId), { ...item, id: itemId });
    } else {
      setData(prev => {
          const next = [...prev, item];
          localStorage.setItem(storageKey, JSON.stringify(next));
          return next;
      });
    }
  };

  const update = async (item: T) => {
    if (user) {
      await setDoc(doc(db, `users/${user.uid}/${collectionName}`, String(item.id)), item);
    } else {
      setData(prev => {
          const next = prev.map(i => i.id === item.id ? item : i);
          localStorage.setItem(storageKey, JSON.stringify(next));
          return next;
      });
    }
  };

  const remove = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, `users/${user.uid}/${collectionName}`, String(id)));
    } else {
      setData(prev => {
          const next = prev.filter(i => i.id !== id);
          localStorage.setItem(storageKey, JSON.stringify(next));
          return next;
      });
    }
  };

  return { data, add, update, remove, loading };
}
