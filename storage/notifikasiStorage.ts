import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser as loadAuthUser } from "./password";

export interface Notification {
  id: string;
  sender: string;
  message: string;
  date: string;
  read: boolean;
  orderId?: string;
}

const getStorageKey = async () => {
  const authUser = await loadAuthUser();
  const username = authUser ? authUser.username : "guest";
  return `@notifikasi_data_${username}`;
};

export const loadNotifications = async (): Promise<Notification[]> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    } else {
      const initial: Notification = {
        id: "1",
        sender: "Seller",
        message: "Halo, selamat datang di Udin Shop! Mulai belanja kebutuhan Anda sekarang.",
        date: new Date().toISOString(),
        read: false,
      };
      await AsyncStorage.setItem(key, JSON.stringify([initial]));
      return [initial];
    }
  } catch (error) {
    console.error("Error loading notifications:", error);
    return [];
  }
};

export const saveNotification = async (notification: Omit<Notification, "id" | "date" | "read">) => {
  try {
    const existing = await loadNotifications();
    const newNotif: Notification = {
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString(),
      read: false,
      ...notification,
    };
    const key = await getStorageKey();
    await AsyncStorage.setItem(key, JSON.stringify([newNotif, ...existing]));
  } catch (error) {
    console.error("Error saving notification:", error);
  }
};

export const markAsRead = async (id: string) => {
  try {
    const existing = await loadNotifications();
    const updated = existing.map((n) => (n.id === id ? { ...n, read: true } : n));
    const key = await getStorageKey();
    await AsyncStorage.setItem(key, JSON.stringify(updated));
  } catch (error) {
    console.error("Error marking as read:", error);
  }
};

export const clearNotifications = async () => {
  const key = await getStorageKey();
  await AsyncStorage.removeItem(key);
};
