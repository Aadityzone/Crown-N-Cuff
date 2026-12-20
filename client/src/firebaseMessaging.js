import {
  getMessaging,
  getToken,
  onMessage,
} from 'firebase/messaging';

import app from './firebase';

const messaging = getMessaging(app);

export const requestNotificationPermission = async () => {
  try {
    if (!('Notification' in window)) {
      console.log('Notifications are not supported by this browser.');
      return null;
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      console.log('Notification permission denied.');
      return null;
    }

    // Explicitly register our Firebase service worker.
    const registration =
      await navigator.serviceWorker.register(
        '/firebase-messaging-sw.js'
      );

    console.log('Firebase service worker registered.');

    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      console.log('FCM token was not generated.');
      return null;
    }

    console.log('FCM token generated.');

    return token;
  } catch (error) {
    console.error('FCM error:', error);
    return null;
  }
};

export const listenForForegroundMessages = (callback) => {
  return onMessage(messaging, callback);
};