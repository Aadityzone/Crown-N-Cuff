importScripts(
  'https://www.gstatic.com/firebasejs/12.18.0/firebase-app-compat.js'
);

importScripts(
  'https://www.gstatic.com/firebasejs/12.18.0/firebase-messaging-compat.js'
);


firebase.initializeApp({
  apiKey: "AIzaSyBn8th4Bg-2rltKdmwcPV3sKF9U6YR5BIc",
  authDomain: "crown-cuff.firebaseapp.com",
  projectId: "crown-cuff",
  storageBucket: "crown-cuff.firebasestorage.app",
  messagingSenderId: "691691448996",
  appId: "1:691691448996:web:7d3e8c9380b0361c441431",
  measurementId: "G-DX3V9EF3WR"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    '[firebase-messaging-sw.js] Background message:',
    payload
  );

  const title =
    payload.notification?.title ||
    'Crown $ Cuff';

  const options = {
    body:
      payload.notification?.body ||
      'You have a new notification.',
    icon: '/crown-cuff-logo.png',
    badge: '/crown-cuff-logo.png',
    data: payload.data || {},
  };

  self.registration.showNotification(
    title,
    options
  );
});