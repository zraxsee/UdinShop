import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser as loadAuthUser } from "./password";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selected: boolean;
}

const getStorageKey = async () => {
  const authUser = await loadAuthUser();
  const username = authUser ? authUser.username : "guest";
  return `@cart_data_${username}`;
};

export const loadCart = async (): Promise<CartItem[]> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    } else {
      // Dummy initial data to match image
      const initial: CartItem[] = [
        {
          id: "1",
          name: "Baju putih",
          price: 200000,
          image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400",
          quantity: 1,
          selected: false,
        }
      ];
      await AsyncStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
  } catch (error) {
    console.error("Error loading cart:", error);
    return [];
  }
};

export const saveCart = async (cart: CartItem[]) => {
  try {
    const key = await getStorageKey();
    await AsyncStorage.setItem(key, JSON.stringify(cart));
  } catch (error) {
    console.error("Error saving cart:", error);
  }
};

export const addToCart = async (item: Omit<CartItem, "id" | "quantity" | "selected">) => {
  try {
    const cart = await loadCart();
    
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex((cartItem) => cartItem.name === item.name);
    
    if (existingItemIndex >= 0) {
      // Item exists, increment quantity
      cart[existingItemIndex].quantity += 1;
      await saveCart([...cart]);
    } else {
      // New item, add to front of cart
      const newId = Math.random().toString(36).substring(7);
      const newItem: CartItem = { ...item, id: newId, quantity: 1, selected: false };
      await saveCart([newItem, ...cart]);
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
  }
};
