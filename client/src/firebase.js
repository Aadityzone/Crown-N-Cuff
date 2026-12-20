import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyBn8th4Bg-2rltKdmwcPV3sKF9U6YR5BIc",
  authDomain: "crown-cuff.firebaseapp.com",
  projectId: "crown-cuff",
  storageBucket: "crown-cuff.firebasestorage.app",
  messagingSenderId: "691691448996",
  appId: "1:691691448996:web:7d3e8c9380b0361c441431",
  measurementId: "G-DX3V9EF3WR"
};

const app = initializeApp(firebaseConfig);

export default app;