import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";

export interface Address {
  id: string;
  label: string; // e.g. Home, Office
  receiver: string;
  phone: string;
  detail: string;
  isDefault: boolean;
}

const getStorageKey = async () => {
  const user = await loadUser();
  const username = user ? user.username : "guest";
  return `@udin_addresses_v1_${username}`;
};

export const loadAddresses = async (): Promise<Address[]> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    if (data) return JSON.parse(data);
    return [];
  } catch (e) {
    return [];
  }
};

export const saveAddresses = async (addresses: Address[]) => {
  const key = await getStorageKey();
  await AsyncStorage.setItem(key, JSON.stringify(addresses));
};

export const addAddress = async (address: Omit<Address, "id">) => {
  const addresses = await loadAddresses();
  const newAddress: Address = {
    ...address,
    id: Math.random().toString(36).substr(2, 9),
  };
  
  if (newAddress.isDefault) {
    addresses.forEach(a => a.isDefault = false);
  } else if (addresses.length === 0) {
    newAddress.isDefault = true;
  }

  await saveAddresses([newAddress, ...addresses]);
  return newAddress;
};
