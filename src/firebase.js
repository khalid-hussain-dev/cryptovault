import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCRL6Gt0pD3LNOfBoEyYpC8QQj3BE9bLBc",
  authDomain: "cryptovault-4f2de.firebaseapp.com",
  projectId: "cryptovault-4f2de",
  storageBucket: "cryptovault-4f2de.firebasestorage.app",
  messagingSenderId: "972646323201",
  appId: "1:972646323201:web:c1c66dfceb7a4c0a7d1c00",
  measurementId: "G-KXSC78QZ7D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
