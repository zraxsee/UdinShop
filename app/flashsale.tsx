import React, { useCallback, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { loadProducts } from "../storage/productStorage";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");
const cardWidth = (width - 40) / 2;

export default function FlashSalePage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        const allProducts = await loadProducts();
        // For dummy, we take the first 10 products as Flash Sale
        setProducts(allProducts.slice(0, 10));
      };
      fetchData();
    }, [])
  );

  const formatCurrency = (num: number) => {
    return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const renderItem = ({ item, index }: { item: any, index: number }) => {
    const discountedPrice = item.price / 2;
    const soldPercentage = 40 + (index * 12) % 55;

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => router.push({
          pathname: "/home",
          params: { 
            openItem: JSON.stringify({ ...item, price: discountedPrice, originalPrice: item.price, isFlashSale: true }) 
          }
        })}
      >
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>50% OFF</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCurrency(discountedPrice)}</Text>
            <Text style={styles.originalPrice}>{formatCurrency(item.price)}</Text>
          </View>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${soldPercentage}%` }]} />
            <Text style={styles.progressText}>Terjual {soldPercentage}%</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={["#0f172a", "#334155"]}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>FLASH SALE</Text>
          <Text style={styles.headerSubtitle}>Berakhir dalam 02:45:12</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  header: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.9,
  },
  listContainer: {
    padding: 12,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#fff",
    width: cardWidth,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  image: {
    width: "100%",
    height: cardWidth,
    backgroundColor: "#f9f9f9",
  },
  discountBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#334155",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderBottomLeftRadius: 8,
  },
  discountText: {
    color: "#38BDF8",
    fontSize: 10,
    fontWeight: "800",
  },
  cardInfo: {
    padding: 10,
  },
  name: {
    fontSize: 13,
    color: "#333",
    height: 36,
  },
  priceRow: {
    marginTop: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#38BDF8",
  },
  originalPrice: {
    fontSize: 11,
    color: "#999",
    textDecorationLine: "line-through",
  },
  progressContainer: {
    height: 16,
    backgroundColor: "#E0F2FE",
    borderRadius: 8,
    marginTop: 8,
    justifyContent: "center",
    overflow: "hidden",
  },
  progressBar: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: "#38BDF8",
  },
  progressText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    zIndex: 1,
  },
});
