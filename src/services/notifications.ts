import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async (_notification) => ({
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),

    });
  } catch (e) {
    console.warn('Failed to set notification handler:', e);
  }
}

const isExpoGo = Constants.appOwnership === 'expo';



export const notificationService = {
  async requestPermissions() {
    if (isExpoGo && Platform.OS === 'android') {
      console.warn('Notifications are not fully supported in Expo Go on Android SDK 53+. Skipping permission request.');
      return false;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (Platform.OS === 'android' && !isExpoGo) {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#7C6FF7',
        });
      }

      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Error requesting notification permissions:', e);
      return false;
    }
  },

  async scheduleBookmarkMilestoneNotification() {
    if (isExpoGo && Platform.OS === 'android') return;
    
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Milestone Reached! 🎯",
          body: "You've saved 5 courses! Time to start learning and growing your skills.",
          data: { screen: 'bookmarks' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });
    } catch (e) {
      console.warn('Failed to schedule notification:', e);
    }
  },

  async scheduleInactivityReminder() {
    if (isExpoGo && Platform.OS === 'android') return;

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Miss us? 📚",
          body: "Your courses are waiting for you. Just 15 minutes today can make a difference!",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 24 * 60 * 60,
        },
      });
    } catch (e) {
      console.warn('Failed to schedule inactivity reminder:', e);
    }
  },

  async cancelAll() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (e) {
      console.warn('Failed to cancel notifications:', e);
    }
  }
};

