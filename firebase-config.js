import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDN20qqYtyqt6GrtQYumEz88F2F3sRDdA4",
  authDomain: "nexhost-e4196.firebaseapp.com",
  projectId: "nexhost-e4196",
  storageBucket: "nexhost-e4196.firebasestorage.app",
  messagingSenderId: "647388539913",
  appId: "1:647388539913:web:b8e6b6cdb90c24f06cdcd8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);