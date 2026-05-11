import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser as loadAuthUser } from "./password";

export const loadUser = async () => {
  try {
    let authUser = await loadAuthUser();
    
    // If authUser is not found immediately, wait a bit (might be initializing)
    if (!authUser) {
      await new Promise(resolve => setTimeout(resolve, 500));
      authUser = await loadAuthUser();
    }

    if (!authUser) return null;

    // Always read profile by current auth username.
    const PROFILE_KEY = `@profile_v2_${authUser.username}`;
    const data = await AsyncStorage.getItem(PROFILE_KEY);

    if (data) {
      const parsed = JSON.parse(data);
      return {
        ...parsed,
        // force latest auth identity
        username: authUser.username,
        email: parsed.email || authUser.email || `${authUser.username}@udinshop.com`,
      };
    }

    return {
      name: authUser.username,
      email: authUser.email || `${authUser.username}@udinshop.com`,
      bio: `Hi, saya ${authUser.username}!`,
      phone: "-",
      avatar: null,
      username: authUser.username,
    };
  } catch (error) {
    console.error("Load profile failed:", error);
    return null;
  }
};

export const saveUser = async (userData: any) => {
  try {
    const authUser = await loadAuthUser();
    if (!authUser) throw new Error("No active session");
    
    const PROFILE_KEY = `@profile_v2_${authUser.username}`;
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(userData));
  } catch (error) {
    console.error("Save profile failed:", error);
  }
};
