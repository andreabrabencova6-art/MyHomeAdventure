import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAZwOO3Sq9lhju5PAMKq_0TjUiv5cxfQTY",
  authDomain: "myhomeadventure-96a68.firebaseapp.com",
  projectId: "myhomeadventure-96a68",
  storageBucket: "myhomeadventure-96a68.firebasestorage.app",
  messagingSenderId: "1030373633631",
  appId: "1:1030373633631:web:a7bbc6af1fc79375bf75ea"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };