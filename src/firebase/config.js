// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCXaJzxQDea4_09U-00p15Nn6LKC6JE8J4",
  authDomain: "watch-together-app-b7392.firebaseapp.com",
  projectId: "watch-together-app-b7392",
  storageBucket: "watch-together-app-b7392.firebasestorage.app",
  messagingSenderId: "261640063005",
  appId: "1:261640063005:web:edf18a2befc98c765a9ef4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the services you need
export const auth = getAuth(app);
export const db = getFirestore(app);