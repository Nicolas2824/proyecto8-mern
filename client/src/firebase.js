// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "mern-urbana.firebaseapp.com",
  projectId: "mern-urbana",
  storageBucket: "mern-urbana.firebasestorage.app",
  messagingSenderId: "730644893749",
  appId: "1:730644893749:web:af2b88bc31ae44a6e6617c"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);