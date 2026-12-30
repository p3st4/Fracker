// A Firebase projekt beállításai (Firebase Console → Project settings → Your apps).
// Ezek NEM titkos adatok: a hozzáférést a firestore.rules védi, nem ez a fájl.
// Ha az értéke null, az app próbamódban fut, és csak az adott eszközön tárol.
// Csak az értékeket írd át: az "export" kell, a Firebase mintakódjának import sorai nem.
export const firebaseConfig = {
  apiKey: "AIzaSyCSuJDDii4cE3kA720u-rnDm3L5Fd1vaGo",
  authDomain: "fracker-ec5c1.firebaseapp.com",
  projectId: "fracker-ec5c1",
  storageBucket: "fracker-ec5c1.firebasestorage.app",
  messagingSenderId: "797419966469",
  appId: "1:797419966469:web:3fffbdb112699f45994c6c",
};
