import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";
import { grantMembershipVoucher } from "./voucherStorage";

export interface Transaction {
  id: string;
  type: "IN" | "OUT";
  amount: number;
  description: string;
  date: string;
}

export interface Wallet {
  balance: number;
  coins: number;
  totalSpent: number;
  membership: "Bronze" | "Silver" | "Gold" | "Platinum";
  transactions: Transaction[];
}

const getWalletKey = async () => {
  const user = await loadUser();
  return user ? `@udinpay_v2_${user.username}` : "@udinpay_v2_guest";
};

export const loadWallet = async (): Promise<Wallet> => {
  try {
    const key = await getWalletKey();
    const data = await AsyncStorage.getItem(key);
    if (data) {
      const wallet = JSON.parse(data);
      // Recalculate membership just in case
      wallet.membership = calculateMembership(wallet.totalSpent || 0);
      return wallet;
    }
    
    // Initial balance for fake ecosystem
    const initialWallet: Wallet = {
      balance: 500000,
      coins: 5000,
      totalSpent: 0,
      membership: "Bronze",
      transactions: [
        {
          id: "tx-init",
          type: "IN",
          amount: 500000,
          description: "Bonus Pengguna Baru",
          date: new Date().toLocaleDateString("id-ID"),
        }
      ]
    };
    await AsyncStorage.setItem(key, JSON.stringify(initialWallet));
    return initialWallet;
  } catch (error) {
    return { balance: 0, coins: 0, totalSpent: 0, membership: "Bronze", transactions: [] };
  }
};

const calculateMembership = (spent: number) => {
  if (spent >= 10000000) return "Platinum";
  if (spent >= 5000000) return "Gold";
  if (spent >= 1000000) return "Silver";
  return "Bronze";
};

export const updateBalance = async (amount: number, description: string, type: "IN" | "OUT") => {
  try {
    const key = await getWalletKey();
    const wallet = await loadWallet();
    
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      amount,
      description,
      date: new Date().toLocaleDateString("id-ID"),
    };

    let newBalance = wallet.balance;
    let newTotalSpent = wallet.totalSpent || 0;
    let newCoins = wallet.coins || 0;

    if (type === "IN") {
      newBalance += amount;
    } else {
      if (newBalance < amount) throw new Error("Saldo UdinPay tidak mencukupi");
      newBalance -= amount;
      newTotalSpent += amount;
      
      // Tiered Cashback Logic
      let cashbackRate = 0.01; // Bronze
      if (wallet.membership === "Silver") cashbackRate = 0.012;
      if (wallet.membership === "Gold") cashbackRate = 0.02;
      if (wallet.membership === "Platinum") cashbackRate = 0.05;

      newCoins += Math.floor(amount * cashbackRate);
    }

    const newTier = calculateMembership(newTotalSpent);
    
    if (newTier !== wallet.membership) {
      // Level Up! Grant voucher
      await grantMembershipVoucher(newTier);
    }

    const updatedWallet: Wallet = {
      ...wallet,
      balance: newBalance,
      totalSpent: newTotalSpent,
      coins: newCoins,
      membership: newTier,
      transactions: [newTransaction, ...wallet.transactions],
    };

    await AsyncStorage.setItem(key, JSON.stringify(updatedWallet));
    return updatedWallet;
  } catch (error: any) {
    throw error;
  }
};

export const useCoins = async (amount: number) => {
  try {
    const key = await getWalletKey();
    const wallet = await loadWallet();
    
    if (wallet.coins < amount) throw new Error("Koin tidak mencukupi");

    const updatedWallet: Wallet = {
      ...wallet,
      coins: wallet.coins - amount,
    };

    await AsyncStorage.setItem(key, JSON.stringify(updatedWallet));
    return updatedWallet;
  } catch (error: any) {
    throw error;
  }
};
