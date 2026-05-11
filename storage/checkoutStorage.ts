import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";

export interface CheckoutItem {
  id?: string; // cart item id if it came from cart
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface CheckoutSession {
  source: "cart" | "direct";
  items: CheckoutItem[];
}

const getStorageKey = async () => {
  const user = await loadUser();
  const username = user ? user.username : "guest";
  return `@checkout_session_${username}`;
};

export const setCheckoutSession = async (session: CheckoutSession) => {
  try {
    const key = await getStorageKey();
    await AsyncStorage.setItem(key, JSON.stringify(session));
  } catch (error) {
    console.error("Error setting checkout session:", error);
  }
};

export const getCheckoutSession = async (): Promise<CheckoutSession | null> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error getting checkout session:", error);
    return null;
  }
};

export const clearCheckoutSession = async () => {
  const key = await getStorageKey();
  await AsyncStorage.removeItem(key);
};
