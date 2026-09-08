import { doc } from "firebase/firestore";
try {
  doc({ type: "firestore" }, "users", 123);
} catch(e) {
  console.log(e.stack);
}
