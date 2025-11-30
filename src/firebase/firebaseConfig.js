// src/firebase/firebaseConfig.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
// 1. ASEGÚRATE DE IMPORTAR GETFIRESTORE
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDHjejwUCrxTkTeqAN4n4dAezZ3xFJAqyU",
  authDomain: "ecoems-6332c.firebaseapp.com",
  projectId: "ecoems-6332c",
  storageBucket: "ecoems-6332c.firebasestorage.app",
  messagingSenderId: "341777316556",
  appId: "1:341777316556:web:583536a661548f1af9e069",
  measurementId: "G-GEH82ZS6F9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);

// 2. ASEGÚRATE DE CREAR Y EXPORTAR 'db'
export const db = getFirestore(app);