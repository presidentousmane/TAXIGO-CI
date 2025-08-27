// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDs3bsRsUBIoTbBppmH7xKjcUDWYeL5_lE",
  authDomain: "taxigo-ci.firebaseapp.com",
  projectId: "taxigo-ci",
  storageBucket: "taxigo-ci.firebasestorage.app",
  messagingSenderId: "296258431672",
  appId: "1:296258431672:web:2fa67431c11bae031a224d",
  measurementId: "G-BHS9XESXRX"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, db, auth };
