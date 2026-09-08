import { doc, getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";

const app = initializeApp({ projectId: 'test' });
const db = getFirestore(app);

try {
  doc(db, "users/123/col", String(123));
  console.log("Success with string ID!");
} catch(e) {
  console.log(e.stack);
}
