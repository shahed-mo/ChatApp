import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: "reactchat-56bb3.firebaseapp.com",
  projectId: "reactchat-56bb3",
  storageBucket: "reactchat-56bb3.appspot.com",
  messagingSenderId: "977350147411",
  appId: "1:977350147411:web:9aad228e95cecd20e575a6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);