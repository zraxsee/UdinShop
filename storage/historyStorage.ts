import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser as loadAuthUser } from "./password";

export interface PurchaseHistoryItem {
  id: string;
  name: string;
  price: number;
  date: string;
  image: string;
}

const getStorageKey = async () => {
  const authUser = await loadAuthUser();
  const username = authUser ? authUser.username : "guest";
  return `@history_data_${username}`;
};

export const loadHistory = async (): Promise<PurchaseHistoryItem[]> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading history:", error);
    return [];
  }
};

export const savePurchase = async (item: Omit<PurchaseHistoryItem, "id" | "date">) => {
  try {
    const existing = await loadHistory();
    
    // Format date as DD/MM/YY
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yy = String(today.getFullYear()).slice(-2);
    
    const newPurchase: PurchaseHistoryItem = {
      id: Math.random().toString(36).substring(7),
      date: `${dd}/${mm}/${yy}`,
      ...item,
    };
    
    const key = await getStorageKey();
    await AsyncStorage.setItem(key, JSON.stringify([newPurchase, ...existing]));
  } catch (error) {
    console.error("Error saving purchase:", error);
  }
};

export const clearHistory = async () => {
  const key = await getStorageKey();
  await AsyncStorage.removeItem(key);
};
