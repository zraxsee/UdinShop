import React, { useCallback, useState, useEffect } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
  ScrollView,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Feather, MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { loadProducts } from "../storage/productStorage";
import { loadUser } from "../storage/userStorage";
import { loadCart, addToCart } from "../storage/cartStorage";
import { setCheckoutSession } from "../storage/checkoutStorage";
import { toggleFavorite, isProductFavorite } from "../storage/favoriteStorage";
import { loadWallet } from "../storage/walletStorage";
import UdinTabBar from "../components/UdinTabBar";

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FlashTimer = () => {
  const [seconds, setSeconds] = useState(3600 * 2 + 45 * 60 + 12);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={styles.timerBox}><Text style={styles.timerText}>{h}</Text></View>
      <Text style={styles.timerColon}>:</Text>
      <View style={styles.timerBox}><Text style={styles.timerText}>{m}</Text></View>
      <Text style={styles.timerColon}>:</Text>
      <View style={styles.timerBox}><Text style={styles.timerText}>{s}</Text></View>
    </View>
  );
};

const formatCurrency = (num: any) => {
  if (!num) return "-";
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const AnimatedProductCard = React.memo(({ item, width, onPress, formatCurrency }: any) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }; 

  const hasImage = item.image && item.image.length > 0;

  return (
    <TouchableWithoutFeedback
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => onPress(item)}
    >
      <Animated.View style={[styles.card, { width }, { transform: [{ scale: scaleAnim }] }]}>
        {hasImage ? (
          <Image source={{ uri: item.image }} style={[styles.cardImage, { height: width * 1.1 }]} resizeMode="cover" />
        ) : (
          <View style={[styles.cardImage, styles.imagePlaceholder, { height: width * 1.1 }]}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
        <View style={styles.cardFooter}>
          {hasImage ? (
            <Image source={{ uri: item.image }} style={styles.cardThumb} resizeMode="cover" />
          ) : (
            <View style={[styles.cardThumb, styles.imagePlaceholder]} />
          )}
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.cardPrice}>{formatCurrency(item.price)}</Text>
          </View>
        </View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
});

export default function Home() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // 16px padding on left/right container (32 total), plus 12px gap between cards
  const cardWidth = (width - 44) / 2;

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [user, setUser] = useState({ name: "", bio: "", avatar: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showDetailOverlay, setShowDetailOverlay] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [wasOpenedFromDeepLink, setWasOpenedFromDeepLink] = useState(false);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("Dimasukkan ke Keranjang");
  const toastAnim = React.useRef(new Animated.Value(0)).current;
  const [balance, setBalance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 19) return "Selamat Sore";
    return "Selamat Malam";
  };

  const openDetail = async (item: any) => {
    setSelectedProduct(item);
    setShowDetailOverlay(true);
    const isFav = await isProductFavorite(item.id);
    setWishlisted(isFav);
  };

  const closeDetail = () => {
    setShowDetailOverlay(false);
    setTimeout(() => {
      setSelectedProduct(null);
      if (wasOpenedFromDeepLink) {
        setWasOpenedFromDeepLink(false);
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/home");
        }
      }
    }, 300);
  };

  const params = useLocalSearchParams();

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const productData = await loadProducts();
        setProducts(productData);
        setFilteredProducts(productData);

        const userData = await loadUser();
        if (userData) {
          setUser(userData);
        } else {
          router.replace("/");
        }

        const cartData = await loadCart();
        setCartCount(cartData.length);

        const wallet = await loadWallet();
        setBalance(wallet.balance);
        setCoins(wallet.coins);
      };
      loadData();

      if (params.openItem) {
        const checkAndOpen = async () => {
          const productData = await loadProducts();
          const targetId = params.openItem as string;
          let item = productData.find((p: any) => p.id === targetId);
          if (!item) {
            try { item = JSON.parse(targetId); } catch(e) {}
          }
          if (item) {
            setWasOpenedFromDeepLink(true);
            openDetail(item);
            router.setParams({ openItem: undefined });
          }
        };
        checkAndOpen();
      }
    }, [params.openItem])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    const cartData = await loadCart();
    setCartCount(cartData.length);
    const wallet = await loadWallet();
    setBalance(wallet.balance);
    setCoins(wallet.coins);
    const userData = await loadUser();
    if (userData) setUser(userData);
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 800));
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (query.trim() === "") {
      setFilteredProducts(products);
    } else {
      const lowerQuery = query.toLowerCase();
      const filtered = products.filter((p: any) =>
        p.name.toLowerCase().includes(lowerQuery) || 
        (p.category && p.category.toLowerCase().includes(lowerQuery))
      );
      setFilteredProducts(filtered);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) return;
    await addToCart({
      name: selectedProduct.name,
      price: selectedProduct.price,
      image: selectedProduct.image || "",
    });
    
    // Tampilkan animasi Toast
    setToastMessage("Dimasukkan ke Keranjang");
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(1200),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      setToastVisible(false);
    });
  };

  const handleBuyNow = async () => {
    if (!selectedProduct) return;
    
    await setCheckoutSession({
      source: "direct",
      items: [{
        name: selectedProduct.name,
        price: selectedProduct.price,
        image: selectedProduct.image || "",
        quantity: 1
      }]
    });
    
    closeDetail();
    router.push("/checkout");
  };

  const handleToggleWishlist = async () => {
    if (!selectedProduct) return;
    const nowFav = await toggleFavorite(selectedProduct);
    setWishlisted(nowFav);

    // Feedback Toast
    setToastMessage(nowFav ? "Ditambahkan ke Favorit" : "Dihapus dari Favorit");
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(1000),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      setToastVisible(false);
    });
  };

  const renderProduct = ({ item }: { item: any }) => {
    return (
      <AnimatedProductCard 
        item={item} 
        width={cardWidth} 
        onPress={openDetail} 
        formatCurrency={formatCurrency} 
      />
    );
  };

  const flashSaleProducts = products.slice(0, 4);

  const categories = [
    { name: "Elektronik", icon: "laptop", color: "#3B82F6" },
    { name: "Baju", icon: "tshirt-crew", color: "#EC4899" },
    { name: "Sepatu", icon: "shoe-sneaker", color: "#F59E0B" },
    { name: "Tas", icon: "bag-personal", color: "#10B981" },
    { name: "Kecantikan", icon: "sparkles", color: "#8B5CF6" },
  ];

  const renderHeader = () => {
    if (searchQuery.trim() !== "") return null;
    
    return (
      <View style={styles.headerComponent}>
        <View style={styles.greetingSection}>
          <Text style={styles.greetingText}>{getGreeting()},</Text>
          <Text style={styles.userNameText}>{user.name || "Udin Buyer"} 👋</Text>
        </View>

        {/* UdinPay Widget */}        {/* UdinPay Widget */}
        <View style={styles.walletWidget}>
          <TouchableOpacity 
            style={styles.walletMain} 
            onPress={() => router.push("/udinpay")}
          >
            <MaterialCommunityIcons name="wallet-outline" size={20} color="#1C69F6" />
            <Text style={styles.walletValue}>{formatCurrency(balance)}</Text>
            <View style={styles.walletDivider} />
            <MaterialCommunityIcons name="database-outline" size={20} color="#F59E0B" />
            <Text style={styles.walletValue}>{coins.toLocaleString("id-ID")}</Text>
          </TouchableOpacity>
          <View style={styles.walletActions}>
            <TouchableOpacity style={styles.walletActionBtn} onPress={() => router.push("/udinpay")}>
              <Ionicons name="add-circle-outline" size={22} color="#1C69F6" />
              <Text style={styles.walletActionText}>Top Up</Text>
            </TouchableOpacity>
            <View style={styles.actionDivider} />
            <TouchableOpacity style={styles.walletActionBtn} onPress={() => Alert.alert("Scan", "Fitur bayar di toko!")}>
              <Ionicons name="scan-outline" size={22} color="#1C69F6" />
              <Text style={styles.walletActionText}>Bayar</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Categories Bar */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.categoryBar}
          contentContainerStyle={styles.categoryContent}
        >
          {categories.map((cat, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.categoryItem}
              onPress={() => handleSearch(cat.name)}
            >
              <View style={[styles.categoryIconBg, { backgroundColor: cat.color + '20' }]}>
                <MaterialCommunityIcons name={cat.icon as any} size={24} color={cat.color} />
              </View>
              <Text style={styles.categoryText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionDivider} />

        {/* Flash Sale Section */}
        <View style={styles.flashSaleContainer}>
          <View style={styles.flashSaleHeader}>
            <View style={styles.flashSaleTitleRow}>
              <Text style={styles.flashSaleTitle}>FLASH SALE</Text>
              <FlashTimer />
            </View>
            <TouchableOpacity onPress={() => router.push("/flashsale")}>
              <Text style={styles.seeAllText}>Lihat Semua {'>'}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flashSaleList}>
            {flashSaleProducts.map((item: any, index: number) => (
              <TouchableOpacity 
                key={index} 
                style={styles.flashCard} 
                onPress={() => openDetail({ ...item, price: item.price / 2, originalPrice: item.price, isFlashSale: true })}
              >
                <Image source={{ uri: item.image }} style={styles.flashImage} />
                <View style={styles.flashDiscountBadge}>
                  <Text style={styles.flashDiscountText}>50%</Text>
                </View>
                <Text style={styles.flashPrice}>{formatCurrency(item.price / 2)}</Text>
                <View style={styles.flashProgressContainer}>
                  <View style={[styles.flashProgressBar, { width: `${40 + (index * 15) % 50}%` }]} />
                  <Text style={styles.flashProgressText}>TERJUAL {40 + (index * 15) % 50}%</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.sectionDivider} />
        <Text style={styles.recommendationTitle}>Rekomendasi Untuk Anda</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Gradient */}
      <LinearGradient
        colors={["#1C69F6", "#8BEDFA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push("/favorit")}>
          <Ionicons name="heart" size={26} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Cari di Udin Shop..."
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={handleSearch}
          />
          <TouchableOpacity style={styles.searchIconBtn}>
            <Feather name="search" size={18} color="#666" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push("/chat")}>
          <Ionicons name="chatbubbles-outline" size={26} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push("/pesanan")}>
          <Ionicons name="cart" size={28} color="#fff" />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </LinearGradient>

      {/* Main Content */}
      <View style={styles.container}>
        <FlatList
          data={filteredProducts}
          keyExtractor={(i) => i.id?.toString() || Math.random().toString()}
          renderItem={renderProduct}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="database-off-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Produk "{searchQuery}" tidak ditemukan</Text>
              <TouchableOpacity onPress={() => handleSearch("")}>
                <Text style={{ color: "#1C69F6", marginTop: 10 }}>Hapus Pencarian</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>

      {/* Bottom Navigation */}
      <UdinTabBar />

      {/* Shopee-like Detail Overlay via Modal */}
      <Modal animationType="slide" transparent={false} visible={showDetailOverlay} onRequestClose={closeDetail}>
        <View style={styles.overlayContainer}>
          <ScrollView style={styles.overlayScroll} bounces={false} showsVerticalScrollIndicator={false}>
              {/* Header/Image Section */}
              <View style={[styles.detailImageContainer, { height: width }]}>
                {selectedProduct?.image ? (
                  <Image source={{ uri: selectedProduct.image }} style={styles.detailImage} resizeMode="contain" />
                ) : (
                  <View style={[styles.detailImage, styles.imagePlaceholder]}>
                    <Text style={styles.placeholderText}>No Image</Text>
                  </View>
                )}
                
                {/* Back Button */}
                <TouchableOpacity style={[styles.detailBackBtn, { top: Math.max(insets.top + 10, 15) }]} onPress={closeDetail}>
                  <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <View style={[styles.detailHeaderRight, { top: Math.max(insets.top + 10, 15) }]}>
                  <TouchableOpacity style={styles.detailHeaderIcon} onPress={() => Alert.alert("Bagikan", "Link produk telah disalin ke clipboard!")}>
                    <Ionicons name="share-social" size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.detailHeaderIcon} onPress={() => { closeDetail(); router.push("/chat"); }}>
                    <Ionicons name="chatbubbles" size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.detailHeaderIcon} onPress={() => { closeDetail(); router.push("/pesanan"); }}>
                    <Ionicons name="cart" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
              
              {/* Price & Title Section */}
              <View style={styles.detailInfoContainer}>
                <View style={styles.detailPriceRow}>
                  <Text style={styles.detailPrice}>{formatCurrency(selectedProduct?.price)}</Text>
                  <TouchableOpacity onPress={handleToggleWishlist}>
                    <Ionicons name={wishlisted ? "heart" : "heart-outline"} size={28} color={wishlisted ? "#FF4757" : "#999"} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.detailTitle}>{selectedProduct?.name}</Text>
                <View style={styles.detailRatingRow}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.detailRatingText}>4.9/5</Text>
                  <Text style={styles.detailSoldText}> | 10RB+ Terjual</Text>
                </View>
              </View>
              
              <View style={styles.detailDivider} />

              {/* Shop Section (Mock) */}
              <View style={styles.shopSection}>
                <View style={styles.shopAvatarWrapper}>
                  <Ionicons name="storefront" size={24} color="#888" />
                </View>
                <View style={styles.shopInfo}>
                  <Text style={styles.shopName}>Udin Shop Official</Text>
                  <Text style={styles.shopStatus}>Aktif 5 menit lalu</Text>
                </View>
                <TouchableOpacity style={styles.shopBtn}>
                  <Text style={styles.shopBtnText}>Kunjungi Toko</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.detailDivider} />

              {/* Description/Space Section */}
              <View style={styles.detailDescContainer}>
                <Text style={styles.detailDescText}>
                  {selectedProduct?.desc || selectedProduct?.description || "Tidak ada deskripsi lebih lanjut untuk produk ini."}
                </Text>
              </View>
            </ScrollView>

          {/* Animated Toast Notification */}
          {toastVisible && (
            <Animated.View style={[styles.toastContainer, { opacity: toastAnim }]} pointerEvents="none">
              <Ionicons name={toastMessage.includes("Favorit") ? (wishlisted ? "heart" : "heart-dislike") : "checkmark-circle"} size={44} color="#fff" />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </Animated.View>
          )}

          {/* Bottom Action Bar */}
          <View style={[styles.detailBottomBar, { paddingBottom: insets.bottom, height: 60 + insets.bottom }]}>
            <TouchableOpacity style={styles.actionBtnSmall}>
              <Ionicons name="chatbubbles-outline" size={22} color="#38BDF8" />
              <Text style={styles.actionBtnSmallText}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtnSmall, styles.actionBorderLeft]} onPress={handleAddToCart}>
              <MaterialCommunityIcons name="cart-plus" size={22} color="#38BDF8" />
              <Text style={styles.actionBtnSmallText}>Keranjang</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtnBuy} onPress={handleBuyNow}>
              <Text style={styles.actionBtnBuyText}>Beli Sekarang</Text>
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
    paddingHorizontal: 15,
  },
  headerIconBtn: {
    padding: 5,
  },
  cartBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#EF4444",
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#1C69F6",
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  searchBar: {
    flex: 1,
    height: 38,
    backgroundColor: "#EBEBEB",
    borderRadius: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#333",
  },
  searchIconBtn: {
    paddingHorizontal: 10,
    height: "100%",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100, // Space for bottom tab
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    backgroundColor: "#fff",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0f0f0",
  },
  placeholderText: {
    color: "#999",
    fontSize: 12,
  },
  cardFooter: {
    flexDirection: "row",
    padding: 8,
    borderTopWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  cardThumb: {
    width: 24,
    height: 24,
    borderRadius: 2,
    backgroundColor: "#eee",
    borderWidth: 0.5,
    borderColor: "#ccc",
  },
  cardTextContainer: {
    flex: 1,
    marginLeft: 8,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 12,
    color: "#333",
    lineHeight: 16,
  },
  cardPrice: {
    fontSize: 15,
    color: "#38BDF8", // Light blue/cyan color to match image
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
  },
  emptyText: {
    marginTop: 10,
    color: "#999",
    fontSize: 16,
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  overlayScroll: {
    flex: 1,
    marginBottom: 55, // Space for bottom bar
  },
  detailImageContainer: {
    width: "100%",
    backgroundColor: "#fff",
  },
  detailImage: {
    width: "100%",
    height: "100%",
  },
  detailBackBtn: {
    position: "absolute",
    left: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailHeaderRight: {
    position: "absolute",
    right: 10,
    flexDirection: "row",
  },
  detailHeaderIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  detailInfoContainer: {
    padding: 15,
    backgroundColor: "#fff",
  },
  detailPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  detailPrice: {
    fontSize: 26,
    color: "#38BDF8",
    fontWeight: "bold",
  },
  detailTitle: {
    fontSize: 16,
    color: "#333",
    lineHeight: 22,
    marginBottom: 10,
  },
  detailRatingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailRatingText: {
    fontSize: 12,
    color: "#444",
    marginLeft: 4,
    fontWeight: "500",
  },
  detailSoldText: {
    fontSize: 12,
    color: "#777",
  },
  shopSection: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  shopAvatarWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  shopInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shopName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
  shopStatus: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  shopBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#38BDF8",
  },
  shopBtnText: {
    fontSize: 12,
    color: "#38BDF8",
    fontWeight: "600",
  },
  detailDivider: {
    height: 8,
    backgroundColor: "#f2f2f2",
  },
  detailDescContainer: {
    padding: 15,
    backgroundColor: "#fff",
    minHeight: 300,
  },
  detailDescText: {
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
  },
  detailBottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e0e0e0",
  },
  actionBtnSmall: {
    flex: 1.5,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBorderLeft: {
    borderLeftWidth: 1,
    borderColor: "#eee",
  },
  actionBtnSmallText: {
    fontSize: 10,
    color: "#38BDF8",
    marginTop: 2,
  },
  actionBtnBuy: {
    flex: 3,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnBuyText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  toastContainer: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingVertical: 24,
    paddingHorizontal: 32,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  toastText: {
    color: '#fff',
    fontSize: 15,
    marginTop: 12,
    fontWeight: '500',
  },
  headerComponent: {
    paddingBottom: 10,
  },
  categoryBar: {
    backgroundColor: "#fff",
    paddingVertical: 15,
  },
  categoryContent: {
    paddingHorizontal: 15,
  },
  categoryItem: {
    alignItems: "center",
    marginRight: 20,
    width: 70,
  },
  categoryIconBg: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 11,
    color: "#444",
    fontWeight: "500",
  },
  flashSaleContainer: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    marginBottom: 10,
  },
  flashSaleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  flashSaleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flashSaleTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#38BDF8',
    fontStyle: 'italic',
    marginRight: 10,
  },
  timerBox: {
    backgroundColor: '#333',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  timerColon: {
    marginHorizontal: 2,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 13,
    color: '#888',
  },
  flashSaleList: {
    paddingHorizontal: 10,
  },
  flashCard: {
    width: 120,
    marginHorizontal: 5,
  },
  flashImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  flashDiscountBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FFEB3B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
  },
  flashDiscountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E91E63',
  },
  flashPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FF4757',
    marginTop: 8,
    textAlign: 'center',
  },
  flashProgressContainer: {
    height: 14,
    backgroundColor: '#FFE0E3',
    borderRadius: 10,
    marginTop: 6,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  flashProgressBar: {
    height: '100%',
    backgroundColor: '#FF4757',
  },
  flashProgressText: {
    position: 'absolute',
    width: '100%',
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '700',
    color: '#fff',
  },
  sectionDivider: {
    height: 8,
    backgroundColor: '#f2f2f2',
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    padding: 15,
    backgroundColor: '#fff',
  },
  walletWidget: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 0,
    marginTop: -25,
    marginBottom: 15,
    borderRadius: 12,
    padding: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    alignItems: "center",
  },
  walletMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  walletValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginLeft: 6,
  },
  walletDivider: {
    width: 1,
    height: 15,
    backgroundColor: "#eee",
    marginHorizontal: 10,
  },
  walletActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletActionBtn: {
    alignItems: "center",
    paddingHorizontal: 8,
  },
  walletActionText: {
    fontSize: 10,
    color: "#666",
    marginTop: 2,
  },
  actionDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#eee",
  },
  greetingSection: {
    marginBottom: 20,
    marginTop: 5,
  },
  greetingText: {
    fontSize: 14,
    color: "#666",
  },
  userNameText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1e293b",
  },
});