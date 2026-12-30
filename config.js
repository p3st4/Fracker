// A Firebase projekt beállításai (Firebase Console → Project settings → Your apps).
// Ezek NEM titkos adatok: a hozzáférést a firestore.rules védi, nem ez a fájl.
// Amíg az értéke null, az app próbamódban fut, és csak az adott eszközön tárol.

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCSuJDDii4cE3kA720u-rnDm3L5Fd1vaGo",
  authDomain: "fracker-ec5c1.firebaseapp.com",
  projectId: "fracker-ec5c1",
  storageBucket: "fracker-ec5c1.firebasestorage.app",
  messagingSenderId: "797419966469",
  appId: "1:797419966469:web:3fffbdb112699f45994c6c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
