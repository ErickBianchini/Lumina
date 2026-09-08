import { doc } from "firebase/firestore";
try {
  doc({}, "users/uid/col", undefined);
} catch(e) {
  console.log(e.stack);
}
