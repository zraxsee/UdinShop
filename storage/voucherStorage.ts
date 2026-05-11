import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";

export interface Voucher {
  id: string;
  code: string;
  discount: number; // in IDR
  minSpend: number;
  expiry: string;
  isUsed: boolean;
  type: "DISCOUNT" | "SHIPPING";
}

const getVoucherKey = async () => {
  const user = await loadUser();
  return user ? `@vouchers_v1_${user.username}` : "@vouchers_v1_guest";
};

export const loadVouchers = async (): Promise<Voucher[]> => {
  try {
    const key = await getVoucherKey();
    const data = await AsyncStorage.getItem(key);
    if (data) return JSON.parse(data);
    
    // Initial vouchers for new users
    const initial: Voucher[] = [
      { id: "v1", code: "UDINBARU", discount: 15000, minSpend: 50000, expiry: "2026-12-31", isUsed: false, type: "DISCOUNT" },
      { id: "v2", code: "FREEONG", discount: 15000, minSpend: 100000, expiry: "2026-12-31", isUsed: false, type: "SHIPPING" },
    ];
    await AsyncStorage.setItem(key, JSON.stringify(initial));
    return initial;
  } catch (error) {
    return [];
  }
};

export const useVoucher = async (id: string) => {
  const key = await getVoucherKey();
  const vouchers = await loadVouchers();
  const updated = vouchers.map(v => v.id === id ? { ...v, isUsed: true } : v);
  await AsyncStorage.setItem(key, JSON.stringify(updated));
};

export const grantMembershipVoucher = async (tier: string) => {
  const key = await getVoucherKey();
  const vouchers = await loadVouchers();
  
  let newVoucher: Voucher | null = null;
  if (tier === "Silver") newVoucher = { id: `sv-${Date.now()}`, code: "SILVERDEAL", discount: 25000, minSpend: 100000, expiry: "2026-12-31", isUsed: false, type: "DISCOUNT" };
  if (tier === "Gold") newVoucher = { id: `gd-${Date.now()}`, code: "GOLDENFREE", discount: 50000, minSpend: 200000, expiry: "2026-12-31", isUsed: false, type: "DISCOUNT" };
  if (tier === "Platinum") newVoucher = { id: `pl-${Date.now()}`, code: "PLATINUMVIP", discount: 100000, minSpend: 0, expiry: "2026-12-31", isUsed: false, type: "DISCOUNT" };

  if (newVoucher) {
    vouchers.push(newVoucher);
    await AsyncStorage.setItem(key, JSON.stringify(vouchers));
  }
};
