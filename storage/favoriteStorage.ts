import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";
import { Product } from "./productStorage";

const getFavoriteKey = async () => {
  const user = await loadUser();
  const username = user ? user.username : "guest";
  return `@favorite_${username}`;
};

export const loadFavorites = async (): Promise<Product[]> => {
  try {
    const key = await getFavoriteKey();
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading favorites:", error);
    return [];
  }
};

export const toggleFavorite = async (product: Product) => {
  try {
    const key = await getFavoriteKey();
    const favorites = await loadFavorites();
    const exists = favorites.find((p) => p.id === product.id);

    let newFavorites;
    if (exists) {
      newFavorites = favorites.filter((p) => p.id !== product.id);
    } else {
      newFavorites = [product, ...favorites];
    }

    await AsyncStorage.setItem(key, JSON.stringify(newFavorites));
    return !exists; // Returns true if added, false if removed
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return false;
  }
};

export const isProductFavorite = async (productId: string): Promise<boolean> => {
  try {
    const favorites = await loadFavorites();
    return favorites.some((p) => p.id === productId);
  } catch (error) {
    return false;
  }
};
