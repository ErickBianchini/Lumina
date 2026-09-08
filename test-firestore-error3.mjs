import { doc, getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";

const app = initializeApp({ projectId: 'test' });
const db = getFirestore(app);

try {
  doc(db, "users/123/col", 123);
} catch(e) {
  console.log(e.stack);
}
try {
  doc(db, "users/123/col", undefined);
} catch(e) {
  console.log(e.stack);
}
