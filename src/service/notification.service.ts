import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from "expo-notifications";
import { Platform } from "react-native";

const STORAGE_KEY = "studyeye_task_notifications";
const CHANNEL_ID = "study-deadlines";

if (Platform.OS !== "web") {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const getNotificationMap = async (): Promise<Record<string, string>> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveNotificationMap = async (map: Record<string, string>) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn("Could not save notification map:", err);
  }
};

const ensureNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === "web") return false;

  try {
    if (Platform.OS === "android") {
      await setNotificationChannelAsync(CHANNEL_ID, {
        name: "Study Deadlines",
        importance: AndroidImportance.HIGH,
      });
    }

    const { status: existingStatus } = await getPermissionsAsync();
    if (existingStatus === "granted") return true;

    const { status } = await requestPermissionsAsync();
    return status === "granted";
  } catch (err) {
    console.warn("Notification permission check failed:", err);
    return false;
  }
};

export const cancelTaskNotification = async (taskId: string) => {
  if (Platform.OS === "web") return;

  try {
    const map = await getNotificationMap();
    const notificationId = map[taskId];
    if (notificationId) {
      await cancelScheduledNotificationAsync(notificationId);
      delete map[taskId];
      await saveNotificationMap(map);
    }
  } catch (err) {
    console.warn("Could not cancel notification:", err);
  }
};

export const scheduleDeadlineNotification = async (
  taskId: string,
  title: string,
  subject: string,
  dueDate: string
) => {
  if (Platform.OS === "web") return;

  try {
    await cancelTaskNotification(taskId);

    const granted = await ensureNotificationPermission();
    if (!granted) return;

    const parsedDue = new Date(`${dueDate}T00:00:00`);
    if (Number.isNaN(parsedDue.getTime())) return;

    const dueEndOfDay = new Date(`${dueDate}T23:59:59`);
    const now = new Date();
    if (dueEndOfDay <= now) return;

    // Schedule 1 day before dueDate at 9:00 AM
    const reminderDate = new Date(parsedDue);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(9, 0, 0, 0);

    // If 9:00 AM the day before already passed (e.g. task due Today or Tomorrow), remind in 5 seconds
    const triggerDate =
      reminderDate > now ? reminderDate : new Date(now.getTime() + 5000);

    const notificationId = await scheduleNotificationAsync({
      content: {
        title: "StudyEye Deadline Soon!",
        body: `"${title}" (${subject}) is due on ${dueDate}.`,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === "android" ? CHANNEL_ID : undefined,
      },
    });

    const map = await getNotificationMap();
    map[taskId] = notificationId;
    await saveNotificationMap(map);
  } catch (err) {
    console.warn("Could not schedule notification:", err);
  }
};
