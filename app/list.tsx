import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import UdinTabBar from "../components/UdinTabBar";
import { loadHistory, savePurchase, PurchaseHistoryItem } from "../storage/historyStorage";
import { loadOrders, saveOrders, Order } from "../storage/orderStorage";

const formatCurrency = (num: number) => {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function HistoryScreen() {
  const router = useRouter();
  const [historyData, setHistoryData] = useState<PurchaseHistoryItem[]>([]);
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState("SEMUA");

  const params = useLocalSearchParams();

  useFocusEffect(
    useCallback(() => {
      loadData();
      if (params.tab) {
        setActiveTab(params.tab as string);
      }
    }, [params.tab])
  );

  const loadData = async () => {
    const history = await loadHistory();
    const orders = await loadOrders();
    setHistoryData(history);
    setActiveOrders(orders);
  };

  const handleCompleteOrder = async (order: Order) => {
    // 1. Add first item (or all?) to history
    // For simplicity, we add each item in the order to history
    for (const item of order.items) {
      await savePurchase({
        name: item.name,
        price: item.price * item.quantity,
        image: item.image,
      });
    }

    // 2. Remove from active orders
    const orders = await loadOrders();
    const updated = orders.filter(o => o.id !== order.id);
    await saveOrders(updated);

    // 3. Refresh
    loadData();
    Alert.alert("Sukses", "Pesanan telah selesai. Terima kasih!");
  };

  const getFilteredData = () => {
    let filtered: any[] = [];
    if (activeTab === "DIKEMAS") {
      filtered = activeOrders.filter(o => o.status === "PACKING");
    } else if (activeTab === "DIKIRIM") {
      filtered = activeOrders.filter(o => o.status === "SHIPPING");
    } else if (activeTab === "SELESAI") {
      filtered = historyData;
    } else {
      // SEMUA: Combine orders and history
      filtered = [...activeOrders, ...historyData];
    }

    // Sort by date (dummy sort since dates are strings, but they are prepended anyway)
    // To be safe, we keep the order of insertion (newest first)
    return filtered;
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    // Check if it's an Order (from active orders) or PurchaseHistoryItem
    const isOrder = !!item.items;
    const status = isOrder ? (item.status === "PACKING" ? "Dikemas" : "Dikirim") : "Selesai";
    const statusColor = isOrder ? "#F59E0B" : "#38BDF8";
    
    // For Order, we show the first item and "+X lainnya" if multiple
    const displayItem = isOrder ? item.items[0] : item;
    const totalPrice = isOrder ? item.totalPrice : item.price;

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => router.push({ 
          pathname: "/order-detail", 
          params: { id: item.id || historyData.indexOf(item).toString(), type: isOrder ? "active" : "history" } 
        })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.shopRow}>
            <MaterialCommunityIcons name="storefront-outline" size={16} color="#333" />
            <Text style={styles.shopName}>Udin Shop Official</Text>
          </View>
          <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
        </View>
        
        <View style={styles.cardBody}>
          <Image source={{ uri: displayItem.image }} style={styles.image} />
          <View style={styles.details}>
            <Text style={styles.name} numberOfLines={2}>
              {displayItem.name}
              {isOrder && item.items.length > 1 && ` (+${item.items.length - 1} produk lainnya)`}
            </Text>
            <View style={styles.priceRow}>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.price}>{formatCurrency(isOrder ? displayItem.price : item.price)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.totalLabel}>Total Pesanan: <Text style={styles.totalValue}>{formatCurrency(totalPrice)}</Text></Text>
          {status === "Selesai" ? (
            <TouchableOpacity style={styles.buyAgainBtn} onPress={() => router.push("/")}>
              <Text style={styles.buyAgainText}>Beli Lagi</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                {item.status === "SHIPPING" && (
                  <TouchableOpacity 
                    style={[styles.buyAgainBtn, { backgroundColor: "#10B981", marginRight: 8 }]} 
                    onPress={() => handleCompleteOrder(item)}
                  >
                    <Text style={styles.buyAgainText}>Pesanan Diterima</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.buyAgainBtn, { backgroundColor: "#eee" }]} disabled>
                  <Text style={[styles.buyAgainText, { color: "#888" }]}>Lacak</Text>
                </TouchableOpacity>
              </View>
              {item.status === "SHIPPING" && (
                <View style={styles.liveActivity}>
                  <MaterialCommunityIcons name="truck-fast-outline" size={14} color="#10B981" />
                  <Text style={styles.liveText}>Kurir sudah di dekat lokasi Anda</Text>
                </View>
              )}
              {item.status === "PACKING" && (
                <View style={styles.liveActivity}>
                  <MaterialCommunityIcons name="package-variant" size={14} color="#F59E0B" />
                  <Text style={[styles.liveText, { color: "#F59E0B" }]}>Penjual sedang menyiapkan paket</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pesanan Saya</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {["SEMUA", "DIKEMAS", "DIKIRIM", "SELESAI"].map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={getFilteredData()}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={renderOrderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={() => (
          <View style={styles.recommendSection}>
            <View style={styles.recommendHeader}>
              <Text style={styles.recommendTitle}>Mungkin Anda Suka</Text>
              <TouchableOpacity onPress={() => router.push("/")}>
                <Text style={styles.seeAll}>Lihat Semua</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.recommendGrid}>
              {[
                { id: "r1", name: "Jaket Bomber Urban", price: 350000, img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400" },
                { id: "r2", name: "Celana Chino Slim Fit", price: 220000, img: "https://images.unsplash.com/photo-1624371414361-e6e0ed2b876d?w=400" },
              ].map(prod => (
                <TouchableOpacity key={prod.id} style={styles.recommendCard} onPress={() => router.push("/")}>
                  <Image source={{ uri: prod.img }} style={styles.recommendImg} />
                  <Text style={styles.recommendName} numberOfLines={1}>{prod.name}</Text>
                  <Text style={styles.recommendPrice}>{formatCurrency(prod.price)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>Tidak ada pesanan di tab ini</Text>
            <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
              <Text style={styles.shopBtnText}>Belanja Sekarang</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <UdinTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    height: 60,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 2,
    borderColor: "transparent",
  },
  activeTabItem: {
    borderColor: "#38BDF8",
  },
  tabText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#38BDF8",
    fontWeight: "700",
  },
  listContainer: {
    padding: 12,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
    marginBottom: 12,
  },
  shopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  shopName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginLeft: 6,
  },
  statusText: {
    fontSize: 13,
    color: "#38BDF8",
    fontWeight: "500",
  },
  cardBody: {
    flexDirection: "row",
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 6,
    backgroundColor: "#f9f9f9",
  },
  details: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  date: {
    fontSize: 12,
    color: "#888",
  },
  price: {
    fontSize: 14,
    color: "#555",
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: "#f0f0f0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 13,
    color: "#666",
  },
  totalValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#38BDF8",
  },
  buyAgainBtn: {
    backgroundColor: "#38BDF8",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  buyAgainText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    color: "#999",
    fontSize: 16,
    marginTop: 16,
    marginBottom: 20,
  },
  shopBtn: {
    backgroundColor: "#38BDF8",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
  },
  shopBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  liveActivity: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  liveText: {
    fontSize: 11,
    color: "#10B981",
    marginLeft: 4,
    fontStyle: "italic",
  },
  recommendSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 8,
    borderTopColor: "#eee",
  },
  recommendHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 4,
  },
  recommendTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },
  seeAll: {
    fontSize: 12,
    color: "#38BDF8",
    fontWeight: "600",
  },
  recommendGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  recommendCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  recommendImg: {
    width: "100%",
    height: 120,
    borderRadius: 6,
    backgroundColor: "#f9f9f9",
  },
  recommendName: {
    fontSize: 13,
    color: "#333",
    marginTop: 8,
  },
  recommendPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#38BDF8",
    marginTop: 4,
  },
});