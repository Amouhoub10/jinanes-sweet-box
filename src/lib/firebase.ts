import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA0vC2HZfrmdB29SD8tx7-islzASP0zn_I",
  authDomain: "jihanesweets.firebaseapp.com",
  projectId: "jihanesweets",
  storageBucket: "jihanesweets.firebasestorage.app",
  messagingSenderId: "941121073665",
  appId: "1:941121073665:web:bde292e8b6669334ec8600",
  measurementId: "G-SLRN3KZ84H",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
