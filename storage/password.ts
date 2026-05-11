import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import SHA256 from "crypto-js/sha256";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";

// ---------------------------------------------------------
// SECURE STORAGE WRAPPER
// ---------------------------------------------------------
const setSecureItem = async (key: string, value: string) => {
  if (isWeb) {
    await AsyncStorage.setItem(key, value);
  } else {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      await AsyncStorage.setItem(key, value);
    }
  }
};

const getSecureItem = async (key: string) => {
  if (isWeb) {
    return await AsyncStorage.getItem(key);
  } else {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (e) {
      return await AsyncStorage.getItem(key);
    }
  }
};

const deleteSecureItem = async (key: string) => {
  if (isWeb) {
    await AsyncStorage.removeItem(key);
  } else {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      await AsyncStorage.removeItem(key);
    }
  }
};

// Keys
const USERS_LIST_KEY = "all_registered_users_v5";
const SECURE_ACCESS_TOKEN = "jwt_access_token";
const SECURE_REFRESH_TOKEN = "jwt_refresh_token";
const SECURE_BIOMETRIC_USER = "biometric_username";

// ---------------------------------------------------------
// 1. JWT & SECURITY ENGINE
// ---------------------------------------------------------
const generateToken = (username: string, expiresInMinutes: number) => {
  const exp = Date.now() + expiresInMinutes * 60 * 1000;
  const tokenId = Math.random().toString(36).substring(7); // Token Rotation ID
  return JSON.stringify({ username, exp, tokenId });
};

const verifyToken = (token: string | null) => {
  if (!token) return { valid: false, username: null };
  try {
    const payload = JSON.parse(token);
    if (Date.now() > payload.exp) return { valid: false, username: payload.username, expired: true };
    return { valid: true, username: payload.username, tokenId: payload.tokenId };
  } catch (e) {
    return { valid: false, username: null };
  }
};

export const hashPassword = (password: string) => SHA256(password).toString();

export const getAllUsers = async () => {
  try {
    const data = await AsyncStorage.getItem(USERS_LIST_KEY);
    if (data) return JSON.parse(data);
    return [];
  } catch (error) {
    return [];
  }
};

const saveAllUsers = async (users: any[]) => {
  await AsyncStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
};

// ---------------------------------------------------------
// 2. AUTHENTICATION LOGIC
// ---------------------------------------------------------

const saveTokens = async (username: string, rememberMe: boolean) => {
  const accessToken = generateToken(username, 15);
  // Rotation: Refresh token also expires and gets renewed
  const refreshToken = generateToken(username, rememberMe ? 7 * 24 * 60 : 60);

  await setSecureItem(SECURE_ACCESS_TOKEN, accessToken);
  await setSecureItem(SECURE_REFRESH_TOKEN, refreshToken);

  if (rememberMe) {
    await setSecureItem(SECURE_BIOMETRIC_USER, username);
  }
};

export const loginUser = async (username: string, pass: string, rememberMe: boolean = false) => {
  const users = await getAllUsers();
  const userIndex = users.findIndex((u: any) => u.username === username);
  
  if (userIndex === -1) return false;
  
  const user = users[userIndex];

  // Check Account Lockout (Pro Feature)
  if (user.lockUntil && Date.now() < user.lockUntil) {
    const waitSeconds = Math.ceil((user.lockUntil - Date.now()) / 1000);
    throw new Error(`Akun terkunci. Coba lagi dalam ${waitSeconds} detik.`);
  }

  const hashedPass = hashPassword(pass);
  if (user.password === hashedPass) {
    // Login Success: Reset attempts & Record last login
    user.loginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date().toISOString();
    await saveAllUsers(users);
    
    await saveTokens(username, rememberMe);
    return true;
  } else {
    // Login Failed: Increment attempts
    user.loginAttempts = (user.loginAttempts || 0) + 1;
    if (user.loginAttempts >= 5) {
      user.lockUntil = Date.now() + 60 * 1000; // 1 minute lockout
      await saveAllUsers(users);
      throw new Error("Terlalu banyak percobaan gagal. Akun dikunci 1 menit.");
    }
    await saveAllUsers(users);
    return false;
  }
};

export const registerUser = async (username: string, pass: string) => {
  const users = await getAllUsers();
  if (users.find((u: any) => u.username === username)) {
    throw new Error("Username sudah terdaftar!");
  }
  const newUser = { 
    username, 
    password: hashPassword(pass), 
    email: `${username}@example.com`,
    loginAttempts: 0,
    lockUntil: null,
    lastLogin: null,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  await saveAllUsers(users);
};

export const logoutUser = async () => {
  await deleteSecureItem(SECURE_ACCESS_TOKEN);
  await deleteSecureItem(SECURE_REFRESH_TOKEN);
};

// ---------------------------------------------------------
// 3. SESSION & TOKEN ROTATION
// ---------------------------------------------------------

export const loadUser = async () => {
  try {
    const access = await getSecureItem(SECURE_ACCESS_TOKEN);
    const accessCheck = verifyToken(access);

    if (accessCheck.valid) {
      return await getUserProfile(accessCheck.username);
    }

    // Access Token Expired -> Use Refresh Token
    const refresh = await getSecureItem(SECURE_REFRESH_TOKEN);
    const refreshCheck = verifyToken(refresh);

    if (refreshCheck.valid) {
      // SUCCESSFUL ROTATION: Generate NEW access AND NEW refresh token
      await saveTokens(refreshCheck.username!, true); 
      return await getUserProfile(refreshCheck.username);
    }

    await logoutUser();
    return null;
  } catch (err) {
    return null;
  }
};

const getUserProfile = async (username: string | null) => {
  if (!username) return null;
  const users = await getAllUsers();
  return users.find((u: any) => u.username === username) || null;
};

// ---------------------------------------------------------
// 4. BIOMETRIC LOGIC
// ---------------------------------------------------------
export const checkBiometricSupport = async () => {
  if (isWeb) return false;
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    const savedUser = await getSecureItem(SECURE_BIOMETRIC_USER);
    return hasHardware && isEnrolled && !!savedUser;
  } catch (e) {
    return false;
  }
};

export const loginWithBiometrics = async () => {
  const isSupported = await checkBiometricSupport();
  if (!isSupported) throw new Error("Biometrik tidak tersedia.");

  const authResult = await LocalAuthentication.authenticateAsync({
    promptMessage: "Login ke Udin Shop",
    fallbackLabel: "Gunakan Password",
  });

  if (authResult.success) {
    const savedUser = await getSecureItem(SECURE_BIOMETRIC_USER);
    if (savedUser) {
      // Biometric success acts like a full login with rotation
      await saveTokens(savedUser, true);
      return true;
    }
  }
  return false;
};

// ---------------------------------------------------------
// 5. PASSWORD MANAGEMENT
// ---------------------------------------------------------
export const verifyOldPassword = async (oldPass: string) => {
    const currentUser = await loadUser();
    if (!currentUser) throw new Error("Not logged in");
    return currentUser.password === hashPassword(oldPass);
};

export const updatePassword = async (newPassword: string) => {
  try {
    const currentUser = await loadUser();
    if (!currentUser) throw new Error("Not logged in");

    const users = await getAllUsers();
    const userIndex = users.findIndex((u: any) => u.username === currentUser.username);
    
    if (userIndex !== -1) {
      const newHashed = hashPassword(newPassword);
      users[userIndex].password = newHashed;
      await saveAllUsers(users);
      await saveTokens(currentUser.username, true);
    }
  } catch (error) {
    console.error("Update password failed:", error);
    throw error;
  }
};

export const updateUsername = async (newUsername: string) => {
  try {
    const currentUser = await loadUser();
    if (!currentUser) throw new Error("Not logged in");

    const users = await getAllUsers();
    if (users.find((u: any) => u.username === newUsername)) {
      throw new Error("Username sudah digunakan!");
    }

    const userIndex = users.findIndex((u: any) => u.username === currentUser.username);
    if (userIndex !== -1) {
      users[userIndex].username = newUsername;
      await saveAllUsers(users);
      
      // Update session tokens with new username
      await saveTokens(newUsername, true);
      
      // Update biometric user if it was set
      const bioUser = await getSecureItem(SECURE_BIOMETRIC_USER);
      if (bioUser === currentUser.username) {
        await setSecureItem(SECURE_BIOMETRIC_USER, newUsername);
      }
    }
  } catch (error) {
    console.error("Update username failed:", error);
    throw error;
  }
};
