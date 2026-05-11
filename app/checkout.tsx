import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  Pressable,
  Animated,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { getCheckoutSession, clearCheckoutSession, CheckoutSession } from "../storage/checkoutStorage";
import { createOrder, OrderItem } from "../storage/orderStorage";
import { saveNotification } from "../storage/notifikasiStorage";
import { loadCart, saveCart } from "../storage/cartStorage";
import { loadAddresses, Address } from "../storage/addressStorage";
import { loadWallet, updateBalance, useCoins } from "../storage/walletStorage";
import { loadVouchers, useVoucher, Voucher } from "../storage/voucherStorage";

const formatCurrency = (num: number) => {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function CheckoutScreen() {
  const router = useRouter();
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<Address | null>(null);
  const successAnim = React.useRef(new Animated.Value(0)).current;

  // Dummy Interactive States
  const [shippingMethod, setShippingMethod] = useState({ name: "Reguler", desc: "Akan diterima pada 15 - 18 Mei", price: 15000 });
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank (BCA)");
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [useCoinsToggle, setUseCoinsToggle] = useState(false);
  const [userCoins, setUserCoins] = useState(0);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const dummyShipping = [
    { name: "Reguler", desc: "Akan diterima pada 15 - 18 Mei", price: 15000 },
    { name: "Hemat", desc: "Akan diterima pada 17 - 20 Mei", price: 10000 },
    { name: "Kargo", desc: "Akan diterima pada 18 - 22 Mei", price: 35000 },
  ];

  const dummyPayment = [
    "UdinPay",
    "Transfer Bank (BCA)",
    "Transfer Bank (Mandiri)",
    "COD (Bayar di Tempat)",
    "Dompet Digital (Dana/Ovo)"
  ];

  useEffect(() => {
    const loadSession = async () => {
      const data = await getCheckoutSession();
      if (!data || data.items.length === 0) {
        Alert.alert("Error", "Sesi checkout tidak valid.");
        router.back();
        return;
      }
      setSession(data);
      const wallet = await loadWallet();
      setUserCoins(wallet.coins);

      const vchs = await loadVouchers();
      setVouchers(vchs.filter(v => !v.isUsed));
    };
    loadSession();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      const fetchAddress = async () => {
        const addrs = await loadAddresses();
        const def = addrs.find(a => a.isDefault) || addrs[0];
        setCurrentAddress(def || null);
      };
      fetchAddress();
    }, [])
  );

  if (!session) return null;

  const itemTotal = session.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = shippingMethod.price;
  const voucherDiscount = selectedVoucher ? selectedVoucher.discount : 0;
  const coinDiscount = useCoinsToggle ? Math.min(userCoins, itemTotal - voucherDiscount) : 0;
  const grandTotal = itemTotal + shippingCost - voucherDiscount - coinDiscount;

  const handlePlaceOrder = async () => {
    if (!session) return;
    
    if (!currentAddress) {
      Alert.alert("Alamat Belum Ada", "Mohon tambahkan alamat pengiriman terlebih dahulu sebelum membuat pesanan.");
      return;
    }
    
    setIsProcessing(true);

    // Check UdinPay balance if selected
    if (paymentMethod === "UdinPay") {
      try {
        const wallet = await loadWallet();
        if (wallet.balance < grandTotal) {
          setIsProcessing(false);
          Alert.alert(
            "Saldo Tidak Cukup", 
            `Saldo UdinPay Anda (${formatCurrency(wallet.balance)}) tidak mencukupi untuk melakukan pembayaran sebesar ${formatCurrency(grandTotal)}.`,
            [
              { text: "Batal", style: "cancel" },
              { text: "Top Up Sekarang", onPress: () => router.push("/udinpay") }
            ]
          );
          return;
        }
        // Deduct balance
        await updateBalance(grandTotal, `Pembelian Pesanan #${Math.random().toString(36).substr(2, 5).toUpperCase()}`, "OUT");
      } catch (err: any) {
        setIsProcessing(false);
        Alert.alert("Gagal", err.message);
        return;
      }
    }

    // Deduct Coins if toggled
    if (useCoinsToggle && coinDiscount > 0) {
      try {
        await useCoins(coinDiscount);
      } catch (err) {}
    }

    // Use Voucher if selected
    if (selectedVoucher) {
      try {
        await useVoucher(selectedVoucher.id);
      } catch (err) {}
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 1. Save to Order Storage (Active orders)
    const orderItems: OrderItem[] = session.items.map(i => ({
      id: i.id || Math.random().toString(36).substr(2, 9),
      name: i.name,
      price: i.price,
      image: i.image,
      quantity: i.quantity
    }));
    const newOrder = await createOrder(orderItems, grandTotal, currentAddress || undefined);
    setCreatedOrderId(newOrder.id);

    // 2. Remove from cart if source is 'cart'
    if (session.source === "cart") {
      const cart = await loadCart();
      const checkoutIds = session.items.map(i => i.id);
      const remainingCart = cart.filter(item => !checkoutIds.includes(item.id));
      await saveCart(remainingCart);
    }

    // 3. Notification
    await saveNotification({
      sender: "Udin Shop",
      message: `Pesanan #${newOrder.id.substring(0, 8)} berhasil dibuat! Penjual akan segera mengemas barang Anda.`,
      orderId: newOrder.id,
    });

    // 4. Show Success Animation
    setIsProcessing(false);
    setIsSuccess(true);
    Animated.spring(successAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
    }).start();

    // 5. Cleanup session
    await clearCheckoutSession();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={26} color="#38BDF8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Address Section */}
        <TouchableOpacity style={styles.section} onPress={() => router.push("/alamat")}>
          <View style={styles.sectionHeaderRow}>
            <MaterialCommunityIcons name="map-marker-outline" size={20} color="#38BDF8" />
            <Text style={styles.sectionTitle}>Alamat Pengiriman</Text>
            <View style={{ flex: 1 }} />
            <Ionicons name="chevron-forward" size={16} color="#999" />
          </View>
          {currentAddress ? (
            <View style={styles.addressBox}>
              <Text style={styles.addressName}>{currentAddress.receiver} ({currentAddress.phone})</Text>
              <Text style={styles.addressDetail}>{currentAddress.detail}</Text>
            </View>
          ) : (
            <View style={[styles.addressBox, { alignItems: 'center', paddingVertical: 20 }]}>
              <Text style={{ color: "#EF4444", fontWeight: "600" }}>Belum ada alamat. Klik untuk tambah.</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Items Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <MaterialCommunityIcons name="storefront-outline" size={20} color="#555" />
            <Text style={styles.sectionTitle}>Daftar Produk</Text>
          </View>
          {session.items.map((item, index) => (
            <View key={index} style={styles.itemCard}>
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <View style={styles.itemPriceRow}>
                  <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
                  <Text style={styles.itemQty}>x{item.quantity}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Voucher Section */}
        <TouchableOpacity style={styles.section} onPress={() => setShowVoucherModal(true)}>
          <View style={styles.sectionHeaderRow}>
            <MaterialCommunityIcons name="ticket-percent-outline" size={20} color="#EF4444" />
            <Text style={styles.sectionTitle}>Voucher Udin Shop</Text>
            <View style={{ flex: 1 }} />
            <Text style={{ color: selectedVoucher ? "#EF4444" : "#999", fontSize: 13 }}>
              {selectedVoucher ? selectedVoucher.code : "Pilih Voucher"}
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#999" />
          </View>
        </TouchableOpacity>

        {/* Shipping Option */}
        <TouchableOpacity style={styles.section} onPress={() => setShowShippingModal(true)}>
          <Text style={styles.sectionTitleNoIcon}>Opsi Pengiriman</Text>
          <View style={styles.optionBox}>
            <View>
              <Text style={styles.optionTitle}>{shippingMethod.name}</Text>
              <Text style={styles.optionDesc}>{shippingMethod.desc}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.optionPrice}>{formatCurrency(shippingMethod.price)}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#888" style={{ marginLeft: 5 }} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Payment Option */}
        <TouchableOpacity style={styles.section} onPress={() => setShowPaymentModal(true)}>
          <Text style={styles.sectionTitleNoIcon}>Metode Pembayaran</Text>
          <View style={styles.optionBox}>
            <Text style={styles.optionTitle}>{paymentMethod}</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </View>
        </TouchableOpacity>

        {/* Summary */}
        <View style={[styles.section, styles.lastSection]}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal Produk</Text>
            <Text style={styles.summaryValue}>{formatCurrency(itemTotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Ongkos Kirim</Text>
            <Text style={styles.summaryValue}>{formatCurrency(shippingCost)}</Text>
          </View>
          
          {userCoins > 0 && (
            <TouchableOpacity 
              style={styles.coinToggle} 
              onPress={() => setUseCoinsToggle(!useCoinsToggle)}
            >
              <View style={styles.coinInfo}>
                <MaterialCommunityIcons name="database-outline" size={18} color="#F59E0B" />
                <Text style={styles.coinText}>Tukarkan {userCoins.toLocaleString("id-ID")} Udin Koin</Text>
              </View>
              <MaterialCommunityIcons 
                name={useCoinsToggle ? "checkbox-marked-circle" : "checkbox-blank-circle-outline"} 
                size={22} 
                color={useCoinsToggle ? "#38BDF8" : "#ccc"} 
              />
            </TouchableOpacity>
          )}

          {useCoinsToggle && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Diskon Udin Koin</Text>
              <Text style={[styles.summaryValue, { color: "#EF4444" }]}>-{formatCurrency(coinDiscount)}</Text>
            </View>
          )}

          {selectedVoucher && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Diskon Voucher</Text>
              <Text style={[styles.summaryValue, { color: "#EF4444" }]}>-{formatCurrency(voucherDiscount)}</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryTotalLabel}>Total Pembayaran</Text>
            <Text style={styles.summaryTotalValue}>{formatCurrency(grandTotal)}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomLeft}>
          <Text style={styles.bottomLabel}>Total Pembayaran</Text>
          <Text style={styles.bottomPrice}>{formatCurrency(grandTotal)}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.placeOrderBtn, !currentAddress && { backgroundColor: "#ccc" }]} 
          onPress={handlePlaceOrder}
        >
          <Text style={styles.placeOrderText}>Buat Pesanan</Text>
        </TouchableOpacity>
      </View>

      {/* Voucher Modal */}
      <Modal visible={showVoucherModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Voucher</Text>
            <ScrollView style={{ maxHeight: 400 }}>
              {vouchers.map((v, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.modalItem, selectedVoucher?.id === v.id && styles.activeVoucher]}
                  onPress={() => {
                    setSelectedVoucher(v);
                    setShowVoucherModal(false);
                  }}
                >
                  <MaterialCommunityIcons 
                    name={v.type === "SHIPPING" ? "truck-fast-outline" : "ticket-percent-outline"} 
                    size={30} 
                    color="#EF4444" 
                    style={{ marginRight: 15 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalItemTitle}>{v.code}</Text>
                    <Text style={styles.modalItemDesc}>Diskon {formatCurrency(v.discount)}</Text>
                    <Text style={styles.expiryText}>Berakhir: {v.expiry}</Text>
                  </View>
                  {selectedVoucher?.id === v.id && (
                    <MaterialCommunityIcons name="check-circle" size={24} color="#38BDF8" />
                  )}
                </TouchableOpacity>
              ))}
              {vouchers.length === 0 && (
                <Text style={{ textAlign: "center", color: "#999", marginVertical: 20 }}>Belum ada voucher tersedia.</Text>
              )}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowVoucherModal(false)}>
              <Text style={styles.modalCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Shipping Modal */}
      <Modal visible={showShippingModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Opsi Pengiriman</Text>
            {dummyShipping.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.modalItem}
                onPress={() => {
                  setShippingMethod(opt);
                  setShowShippingModal(false);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalItemTitle}>{opt.name}</Text>
                  <Text style={styles.modalItemDesc}>{opt.desc}</Text>
                </View>
                <Text style={styles.modalItemPrice}>{formatCurrency(opt.price)}</Text>
                {shippingMethod.name === opt.name && (
                  <MaterialCommunityIcons name="check" size={20} color="#38BDF8" style={{ marginLeft: 10 }} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowShippingModal(false)}>
              <Text style={styles.modalCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Metode Pembayaran</Text>
            {dummyPayment.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.modalItem}
                onPress={() => {
                  setPaymentMethod(opt);
                  setShowPaymentModal(false);
                }}
              >
                <Text style={styles.modalItemTitle}>{opt}</Text>
                {paymentMethod === opt && (
                  <MaterialCommunityIcons name="check" size={20} color="#38BDF8" />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowPaymentModal(false)}>
              <Text style={styles.modalCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Processing & Success Overlay */}
      {(isProcessing || isSuccess) && (
        <View style={styles.fullOverlay}>
          {isProcessing ? (
            <View style={styles.overlayBox}>
              <ActivityIndicator size="large" color="#38BDF8" />
              <Text style={styles.overlayText}>Sedang Memproses Pesanan...</Text>
            </View>
          ) : (
            <Animated.View style={[styles.overlayBox, { transform: [{ scale: successAnim }] }]}>
              <MaterialCommunityIcons name="check-circle" size={80} color="#10B981" />
              <Text style={styles.successTitle}>Pesanan Berhasil!</Text>
              <Text style={styles.successSub}>Silakan cek status di profil Anda.</Text>
              <TouchableOpacity 
                style={styles.okBtn} 
                onPress={() => router.replace({ pathname: "/order-detail", params: { id: createdOrderId } })}
              >
                <Text style={styles.okBtnText}>Lihat Detail Pesanan</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.backHomeBtn} 
                onPress={() => router.replace("/")}
              >
                <Text style={styles.backHomeText}>Kembali ke Beranda</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    height: 60,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: "500", color: "#222" },
  scrollContainer: { flex: 1 },
  section: {
    backgroundColor: "#fff",
    marginTop: 10,
    padding: 16,
  },
  lastSection: { marginBottom: 30 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 8,
  },
  sectionTitleNoIcon: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  addressBox: { marginLeft: 28 },
  addressName: { fontSize: 15, fontWeight: "500", color: "#222", marginBottom: 4 },
  addressDetail: { fontSize: 14, color: "#666", lineHeight: 20 },
  itemCard: {
    flexDirection: "row",
    backgroundColor: "#fafafa",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  itemImage: { width: 60, height: 60, borderRadius: 6, backgroundColor: "#eee" },
  itemInfo: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  itemName: { fontSize: 14, color: "#222", lineHeight: 18 },
  itemPriceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemPrice: { fontSize: 15, fontWeight: "600", color: "#38BDF8" },
  itemQty: { fontSize: 13, color: "#666" },
  optionBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionTitle: { fontSize: 15, color: "#222" },
  optionDesc: { fontSize: 13, color: "#666", marginTop: 4 },
  optionPrice: { fontSize: 15, fontWeight: "500", color: "#333" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 14, color: "#666" },
  summaryValue: { fontSize: 14, color: "#333" },
  summaryTotalRow: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: "#eee" },
  summaryTotalLabel: { fontSize: 16, fontWeight: "600", color: "#222" },
  summaryTotalValue: { fontSize: 18, fontWeight: "700", color: "#38BDF8" },
  bottomBar: {
    flexDirection: "row",
    height: 70,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e0e0e0",
  },
  bottomLeft: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-end",
    paddingRight: 15,
  },
  bottomLabel: { fontSize: 13, color: "#666" },
  bottomPrice: { fontSize: 18, fontWeight: "700", color: "#38BDF8" },
  placeOrderBtn: {
    backgroundColor: "#38BDF8",
    paddingHorizontal: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  placeOrderText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  fullOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  overlayBox: {
    backgroundColor: "#fff",
    padding: 30,
    borderRadius: 20,
    alignItems: "center",
    width: "80%",
  },
  overlayText: {
    marginTop: 15,
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  coinToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFBEB",
    padding: 12,
    borderRadius: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#FEF3C7",
  },
  coinInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  coinText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#92400E",
    fontWeight: "600",
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#10B981",
    marginTop: 15,
  },
  successSub: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  okBtn: {
    backgroundColor: "#10B981",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  okBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  backHomeBtn: {
    width: "100%",
    paddingVertical: 12,
    alignItems: "center",
  },
  backHomeText: {
    color: "#38BDF8",
    fontSize: 15,
    fontWeight: "600",
  },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 18, fontWeight: "600", color: "#222", marginBottom: 20 },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
  },
  modalItemTitle: { fontSize: 15, fontWeight: "500", color: "#333", flex: 1 },
  modalItemDesc: { fontSize: 13, color: "#777", marginTop: 4 },
  modalItemPrice: { fontSize: 15, fontWeight: "600", color: "#222" },
  modalCloseBtn: {
    marginTop: 20,
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  modalCloseText: { fontSize: 15, fontWeight: "600", color: "#555" },
  activeVoucher: {
    borderColor: "#38BDF8",
    backgroundColor: "#F0F9FF",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  expiryText: {
    fontSize: 10,
    color: "#888",
    marginTop: 2,
  },
});
