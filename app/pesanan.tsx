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
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { loadCart, saveCart, CartItem } from "../storage/cartStorage";
import { setCheckoutSession } from "../storage/checkoutStorage";
import UdinTabBar from "../components/UdinTabBar";

const formatCurrency = (num: number) => {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function KeranjangScreen() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<CartItem | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await loadCart();
    setCartItems(data);
  };

  const toggleSelect = async (id: string) => {
    const updated = cartItems.map((item) =>
      item.id === id ? { ...item, selected: !item.selected } : item
    );
    setCartItems(updated);
    await saveCart(updated);
  };

  const toggleSelectAll = async () => {
    const allSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);
    const updated = cartItems.map((item) => ({ ...item, selected: !allSelected }));
    setCartItems(updated);
    await saveCart(updated);
  };

  const updateQuantity = async (id: string, delta: number) => {
    const updated = cartItems.map((item) => {
      if (item.id === id) {
        const newQuantity = item.quantity + delta;
        return { ...item, quantity: newQuantity > 0 ? newQuantity : 1 };
      }
      return item;
    });
    setCartItems(updated);
    await saveCart(updated);
  };

  const removeItem = async (id: string) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    await saveCart(updated);
  };

  const removeSelectedItems = async () => {
    const updated = cartItems.filter((item) => !item.selected);
    setCartItems(updated);
    await saveCart(updated);
    setIsEditMode(false);
  };

  const handleCheckout = async () => {
    const selectedItems = cartItems.filter((item) => item.selected);
    if (selectedItems.length === 0) return;

    await setCheckoutSession({
      source: "cart",
      items: selectedItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity
      }))
    });

    router.push("/checkout");
  };

  const total = cartItems
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  const allSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.card}>
      {/* Checkbox */}
      <TouchableOpacity style={styles.radioBtn} onPress={() => toggleSelect(item.id)}>
        <MaterialCommunityIcons
          name={item.selected ? "check-circle" : "circle-outline"}
          size={24}
          color={item.selected ? "#38BDF8" : "#888"}
        />
      </TouchableOpacity>

      {/* Clickable Area for Detail */}
      <TouchableOpacity 
        style={styles.cardMain} 
        onPress={() => {
          setSelectedProduct(item);
          setShowDetail(true);
        }}
      >
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={styles.details}>
          <View style={styles.detailsTop}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          </View>
          <Text style={styles.price}>{formatCurrency(item.price)}</Text>
        </View>
      </TouchableOpacity>

      {/* Quantity Controls (Separated from Detail Click) */}
      <View style={styles.qtyContainerRight}>
        <TouchableOpacity onPress={() => updateQuantity(item.id, -1)} style={styles.qtyBtn}>
          <MaterialCommunityIcons name="minus-box-outline" size={22} color="#555" />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity onPress={() => updateQuantity(item.id, 1)} style={styles.qtyBtn}>
          <MaterialCommunityIcons name="plus-box" size={22} color="#38BDF8" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity 
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/home");
              }
            }} 
            style={styles.backBtn}
          >
            <MaterialCommunityIcons name="arrow-left" size={26} color="#38BDF8" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Keranjang saya</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setIsEditMode(!isEditMode)}>
            <Text style={styles.headerUbah}>{isEditMode ? "Selesai" : "Ubah"}</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <MaterialCommunityIcons name="chat-processing" size={28} color="#000" style={styles.chatIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="cart-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Keranjang belanja Anda kosong</Text>
          </View>
        )}
      />

      {/* Bottom Checkout Bar */}
      <View style={styles.checkoutBar}>
        <TouchableOpacity style={styles.selectAllContainer} onPress={toggleSelectAll}>
          <MaterialCommunityIcons
            name={allSelected ? "check-circle" : "circle-outline"}
            size={24}
            color={allSelected ? "#38BDF8" : "#888"}
          />
          <Text style={styles.selectAllText}>Semua</Text>
        </TouchableOpacity>

        <View style={styles.checkoutRight}>
          {!isEditMode && <Text style={styles.totalPrice}>{formatCurrency(total)}</Text>}
          
          {isEditMode ? (
            <TouchableOpacity 
              style={[styles.checkoutBtn, styles.deleteBtn, total === 0 && { opacity: 0.5 }]} 
              disabled={total === 0}
              onPress={removeSelectedItems}
            >
              <Text style={styles.checkoutBtnText}>Hapus</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.checkoutBtn, total === 0 && { opacity: 0.5 }]} disabled={total === 0} onPress={handleCheckout}>
              <Text style={styles.checkoutBtnText}>Checkout</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Product Detail Modal */}
      <Modal visible={showDetail} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowDetail(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Detail Produk</Text>
              <View style={{ width: 28 }} />
            </View>

            {selectedProduct && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image source={{ uri: selectedProduct.image }} style={styles.detailImage} />
                <View style={styles.detailInfo}>
                  <Text style={styles.detailPrice}>{formatCurrency(selectedProduct.price)}</Text>
                  <Text style={styles.detailName}>{selectedProduct.name}</Text>
                  <View style={styles.detailDivider} />
                  <Text style={styles.detailSubTitle}>Deskripsi Produk</Text>
                  <Text style={styles.detailDesc}>
                    Produk berkualitas dari Udin Shop Official. Dibuat dengan bahan premium dan desain modern yang cocok untuk aktivitas sehari-hari Anda. Dijamin puas dan original 100%.
                  </Text>
                </View>
              </ScrollView>
            )}

            <TouchableOpacity 
              style={styles.closeBtn} 
              onPress={() => setShowDetail(false)}
            >
              <Text style={styles.closeBtnText}>Kembali ke Keranjang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "400",
    color: "#222",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerUbah: {
    fontSize: 14,
    color: "#555",
    marginRight: 15,
  },
  chatIcon: {
    marginLeft: 5,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  radioBtn: {
    paddingRight: 12,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 6,
    backgroundColor: "#f5f5f5",
  },
  details: {
    flex: 1,
    marginLeft: 12,
    height: 70,
    justifyContent: "space-between",
  },
  detailsTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: {
    fontSize: 15,
    color: "#111",
  },
  detailsBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  price: {
    fontSize: 15,
    color: "#38BDF8",
  },
  qtyContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  qtyBtn: {
    paddingHorizontal: 4,
  },
  qtyBox: {
    backgroundColor: "#EFEFEF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginHorizontal: 8,
    borderRadius: 4,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  checkoutBar: {
    flexDirection: "row",
    height: 70,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  selectAllContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectAllText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#111",
  },
  checkoutRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  totalPrice: {
    fontSize: 18,
    color: "#38BDF8",
    fontWeight: "400",
    marginRight: 15,
  },
  checkoutBtn: {
    backgroundColor: "#38BDF8",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  checkoutBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "400",
  },
  deleteBtn: {
    backgroundColor: "red",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    color: "#777",
    fontSize: 16,
    marginTop: 10,
  },
  cardMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  qtyContainerRight: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: "80%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  detailImage: {
    width: "100%",
    height: 300,
    borderRadius: 15,
    backgroundColor: "#f9f9f9",
  },
  detailInfo: {
    marginTop: 20,
  },
  detailPrice: {
    fontSize: 24,
    fontWeight: "800",
    color: "#38BDF8",
  },
  detailName: {
    fontSize: 18,
    color: "#111",
    marginTop: 8,
    lineHeight: 26,
  },
  detailDivider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 20,
  },
  detailSubTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
  },
  detailDesc: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
  },
  closeBtn: {
    backgroundColor: "#38BDF8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  closeBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});