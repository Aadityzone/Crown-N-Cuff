import api from './api';
import { requestNotificationPermission } from '../firebaseMessaging';

export const registerDeviceForNotifications = async () => {
  try {
    const token = await requestNotificationPermission();

    if (!token) {
      return false;
    }

    await api.post('/api/notifications/token', {
      token,
      platform: 'web',
    });

    console.log('Device registered for notifications.');

    return true;
  } catch (error) {
    console.error(
      'Failed to register notification device:',
      error
    );

    return false;
  }
};