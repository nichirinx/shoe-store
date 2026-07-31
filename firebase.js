// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA-2EvgUZwdDiyCWhp4poeDxiFZZ5iMqhc",
  authDomain: "bello-store-258c5.firebaseapp.com",
  projectId: "bello-store-258c5",
  storageBucket: "bello-store-258c5.firebasestorage.app",
  messagingSenderId: "587280588551",
  appId: "1:587280588551:web:617d24227e4a84f3f7afa2"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
//Initialize Firestore
const db = firebase.firestore();