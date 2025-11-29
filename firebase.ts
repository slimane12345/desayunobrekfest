
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCsDf7fDpyWUr9buNyrjW7xepevLjCyu6w",
  authDomain: "ftori-1a7da.firebaseapp.com",
  projectId: "ftori-1a7da",
  storageBucket: "ftori-1a7da.firebasestorage.app",
  messagingSenderId: "538596261079",
  appId: "1:538596261079:web:5277f98489c7db263d8492",
  measurementId: "G-FPGP5T2LX5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);
