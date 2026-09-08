import { doc } from "firebase/firestore";
try {
  doc({ type: "firestore" }, undefined);
} catch(e) {
  console.log(e.stack);
}
try {
  doc({ type: "firestore" }, "users/undefined");
} catch (e) { console.log(e.stack); }
