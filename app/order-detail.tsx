import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { loadOrders, Order } from "../storage/orderStorage";
import { loadHistory, PurchaseHistoryItem } from "../storage/historyStorage";

const formatCurrency = (num: number) => {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id, type } = useLocalSearchParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    if (type === "history") {
      const history = await loadHistory();
      const item = history.find((h: any, index: number) => (h.id || index.toString()) === id);
      setOrder(item);
    } else {
      const orders = await loadOrders();
      const item = orders.find((o) => o.id === id);
      setOrder(item);
    }
  };

  if (!order) return null;

  const isHistory = type === "history";
  const items = isHistory ? [{ name: order.name, price: order.price, image: order.image, quantity: 1 }] : order.items;
  const status = isHistory ? "Selesai" : (order.status === "PACKING" ? "Dikemas" : "Dikirim");
  const totalPrice = isHistory ? order.price : order.totalPrice;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Pesanan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Status Section */}
        <View style={styles.statusSection}>
          <View>
            <Text style={styles.statusLabel}>Status Pesanan</Text>
            <Text style={styles.statusValue}>{status}</Text>
          </View>
          <MaterialCommunityIcons 
            name={isHistory ? "check-decagram" : "package-variant-closed"} 
            size={40} 
            color="#38BDF8" 
          />
        </View>

        {/* Shipping Section */}
        <View style={styles.infoCard}>
          <View style={styles.infoTitleRow}>
            <MaterialCommunityIcons name="map-marker-outline" size={20} color="#38BDF8" />
            <Text style={styles.infoTitle}>Alamat Pengiriman</Text>
          </View>
          {order.address ? (
            <>
              <Text style={styles.infoName}>{order.address.receiver} ({order.address.phone})</Text>
              <Text style={styles.infoDetail}>{order.address.detail}</Text>
              <View style={styles.labelBadgeSmall}>
                <Text style={styles.labelBadgeText}>{order.address.label}</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.infoName}>Alamat tidak ditemukan</Text>
              <Text style={styles.infoDetail}>Informasi alamat tidak tersedia untuk pesanan ini.</Text>
            </>
          )}
        </View>

        {/* Products Section */}
        <View style={styles.infoCard}>
          <View style={styles.infoTitleRow}>
            <MaterialCommunityIcons name="storefront-outline" size={20} color="#333" />
            <Text style={styles.infoTitle}>Udin Shop Official</Text>
          </View>
          {items.map((item: any, index: number) => (
            <View key={index} style={styles.productItem}>
              <Image source={{ uri: item.image }} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <View style={styles.productPriceRow}>
                  <Text style={styles.productQty}>x{item.quantity}</Text>
                  <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Summary */}
        <View style={styles.infoCard}>
          <View style={styles.infoTitleRow}>
            <MaterialCommunityIcons name="currency-usd" size={20} color="#10B981" />
            <Text style={styles.infoTitle}>Rincian Pembayaran</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal Produk</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalPrice)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal Pengiriman</Text>
            <Text style={styles.summaryValue}>Rp0</Text>
          </View>
          <View style={[styles.summaryRow, { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#eee" }]}>
            <Text style={styles.totalLabel}>Total Pembayaran</Text>
            <Text style={styles.totalValue}>{formatCurrency(totalPrice)}</Text>
          </View>
        </View>

        {/* Order Info */}
        <View style={styles.infoCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.orderInfoLabel}>No. Pesanan</Text>
            <Text style={styles.orderInfoValue}>{id?.toString().toUpperCase()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.orderInfoLabel}>Waktu Pesanan</Text>
            <Text style={styles.orderInfoValue}>{order.date || "Baru saja"}</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.supportBtn} onPress={() => router.push("/chat")}>
          <MaterialCommunityIcons name="chat-question-outline" size={20} color="#38BDF8" />
          <Text style={styles.supportBtnText}>Hubungi Penjual</Text>
        </TouchableOpacity>
        {isHistory && (
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push("/")}>
            <Text style={styles.actionBtnText}>Beli Lagi</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F4F6" },
  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  container: { flex: 1, padding: 15 },
  statusSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  statusLabel: { fontSize: 13, color: "#666" },
  statusValue: { fontSize: 18, fontWeight: "700", color: "#38BDF8", marginTop: 4 },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  infoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  infoTitle: { fontSize: 15, fontWeight: "700", color: "#333", marginLeft: 8 },
  infoName: { fontSize: 14, fontWeight: "600", color: "#111", marginBottom: 4 },
  infoDetail: { fontSize: 13, color: "#666", lineHeight: 18 },
  productItem: {
    flexDirection: "row",
    marginBottom: 15,
  },
  productImage: { width: 60, height: 60, borderRadius: 8, backgroundColor: "#F9FAFB" },
  productInfo: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  productName: { fontSize: 14, color: "#333", lineHeight: 20 },
  productPriceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  productQty: { fontSize: 13, color: "#888" },
  productPrice: { fontSize: 14, fontWeight: "600", color: "#333" },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: "#666" },
  summaryValue: { fontSize: 14, color: "#333" },
  totalLabel: { fontSize: 15, fontWeight: "700", color: "#111" },
  totalValue: { fontSize: 16, fontWeight: "800", color: "#38BDF8" },
  orderInfoLabel: { fontSize: 13, color: "#999" },
  orderInfoValue: { fontSize: 13, color: "#333" },
  footer: {
    backgroundColor: "#fff",
    padding: 15,
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  supportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#38BDF8",
    borderRadius: 8,
    paddingVertical: 10,
    marginRight: 10,
  },
  supportBtnText: { color: "#38BDF8", fontWeight: "600", marginLeft: 8 },
  actionBtn: {
    flex: 1,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingVertical: 10,
  },
  actionBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  labelBadgeSmall: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  labelBadgeText: {
    color: "#38BDF8",
    fontSize: 10,
    fontWeight: "700",
  },
});
