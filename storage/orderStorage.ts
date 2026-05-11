import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";
import { Address } from "./addressStorage";

export type OrderStatus = "UNPAID" | "PACKING" | "SHIPPING" | "REVIEW" | "COMPLETED";

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  date: string;
  address?: Address;
}

const getOrderKey = async () => {
  const user = await loadUser();
  const username = user ? user.username : "guest";
  return `@orders_${username}`;
};

export const loadOrders = async (): Promise<Order[]> => {
  try {
    const key = await getOrderKey();
    const data = await AsyncStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    } else {
      // Create some initial fake orders to make it look alive
      const initialOrders: Order[] = [
        {
          id: "ord-9921",
          items: [
            { id: "p1", name: "Sepatu Sneakers Jordan High Retro", price: 1250000, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", quantity: 1 }
          ],
          totalPrice: 1250000,
          status: "SHIPPING",
          date: "10 Mei 2026",
        },
        {
          id: "ord-8832",
          items: [
            { id: "p2", name: "T-Shirt Oversize Black Edition", price: 150000, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400", quantity: 2 }
          ],
          totalPrice: 300000,
          status: "PACKING",
          date: "11 Mei 2026",
        }
      ];
      await AsyncStorage.setItem(key, JSON.stringify(initialOrders));
      return initialOrders;
    }
  } catch (error) {
    console.error("Load orders failed:", error);
    return [];
  }
};

export const saveOrders = async (orders: Order[]) => {
  try {
    const key = await getOrderKey();
    await AsyncStorage.setItem(key, JSON.stringify(orders));
  } catch (error) {
    console.error("Save orders failed:", error);
  }
};

export const createOrder = async (items: OrderItem[], totalPrice: number, address?: Address) => {
  const orders = await loadOrders();
  const newOrder: Order = {
    id: Math.random().toString(36).substr(2, 9),
    items,
    totalPrice,
    status: "PACKING", // Default to packing after checkout
    address,
    date: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  };
  await saveOrders([newOrder, ...orders]);
  return newOrder;
};

export const getOrderStatusCounts = async () => {
  const orders = await loadOrders();
  const counts = {
    UNPAID: 0,
    PACKING: 0,
    SHIPPING: 0,
    REVIEW: 0,
  };
  orders.forEach((order) => {
    if (order.status !== "COMPLETED") {
      counts[order.status as keyof typeof counts]++;
    }
  });
  return counts;
};
