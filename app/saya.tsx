import React, { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons, Ionicons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { loadUser } from "../storage/userStorage";
import { logoutUser } from "../storage/password";
import { getOrderStatusCounts } from "../storage/orderStorage";
import { loadWallet } from "../storage/walletStorage";
import UdinTabBar from "../components/UdinTabBar";

const formatCurrency = (num: number) => {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function Saya() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [membership, setMembership] = useState("Bronze");
  const [orderCounts, setOrderCounts] = useState({ UNPAID: 0, PACKING: 0, SHIPPING: 0, REVIEW: 0 });

  useFocusEffect(
    React.useCallback(() => {
      const fetchData = async () => {
        const u = await loadUser();
        if (!u) {
          router.replace("/");
        } else {
          setUser(u);
          const counts = await getOrderStatusCounts();
          setOrderCounts(counts);
          const wallet = await loadWallet();
          setBalance(wallet.balance);
          setCoins(wallet.coins);
          setMembership(wallet.membership);
        }
      };
      fetchData();
    }, [])
  );

  const logout = async () => {
    await logoutUser();
    router.replace("/");
  };
  
  const password = () => router.push("/password");
  const editBio = () => router.push("/bio");

  const handleDummyFeature = (name: string) => {
    Alert.alert("Fitur Terkunci", `Fitur ${name} akan segera hadir di update selanjutnya!`);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* Header Gradient */}
      <LinearGradient
        colors={["#1C69F6", "#8BEDFA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerContainer}
      >
        <View style={styles.headerTopRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/edit")}>
            <Ionicons name="settings-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/pesanan")}>
            <Ionicons name="cart-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileRow}>
          <View style={styles.avatarWrapper}>
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <MaterialCommunityIcons name="account" size={50} color="#111" />
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name || "Udin Buyer"}</Text>
            <TouchableOpacity 
              style={styles.badgeContainer} 
              onPress={() => router.push("/membership")}
            >
              <Text style={styles.badgeText}>Member {membership}</Text>
              <Ionicons name="chevron-forward" size={12} color="#fff" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
            <View style={styles.statsRow}>
              <Text style={styles.statsText}><Text style={styles.statsBold}>12</Text> Mengikuti</Text>
              <Text style={styles.statsDivider}> | </Text>
              <Text style={styles.statsText}><Text style={styles.statsBold}>0</Text> Pengikut</Text>
            </View>
          </View>
        </View>

        {/* Compact Wallet Bar */}
        <View style={styles.compactWalletBar}>
          <TouchableOpacity style={styles.compactWalletItem} onPress={() => router.push("/udinpay")}>
            <MaterialCommunityIcons name="wallet-outline" size={18} color="#fff" />
            <Text style={styles.compactWalletText}>UdinPay: {formatCurrency(balance)}</Text>
          </TouchableOpacity>
          <View style={styles.compactDivider} />
          <TouchableOpacity style={styles.compactWalletItem} onPress={() => Alert.alert("Udin Koin", "Kumpulkan koin dari setiap belanja Anda!")}>
            <MaterialCommunityIcons name="gold" size={18} color="#F59E0B" />
            <Text style={styles.compactWalletText}>{coins.toLocaleString("id-ID")} Koin</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Pesanan Saya */}
        {/* <View style={styles.section}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => router.push("/list")}>
            <Text style={styles.sectionTitle}>Pesanan Saya</Text>
            <View style={styles.sectionHeaderRight}>
              <Text style={styles.sectionSubtitle}>Lihat Riwayat Pesanan</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
            </View>
          </TouchableOpacity>
          <View style={styles.orderStatusRow}>
            <TouchableOpacity style={styles.orderStatusBtn} onPress={() => router.push({ pathname: "/list", params: { tab: "SEMUA" } })}>
              <View>
                <MaterialCommunityIcons name="wallet-outline" size={28} color="#555" />
                {orderCounts.UNPAID > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{orderCounts.UNPAID}</Text></View>}
              </View>
              <Text style={styles.orderStatusText}>Belum Bayar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderStatusBtn} onPress={() => router.push({ pathname: "/list", params: { tab: "DIKEMAS" } })}>
              <View>
                <MaterialCommunityIcons name="package-variant-closed" size={28} color="#555" />
                {orderCounts.PACKING > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{orderCounts.PACKING}</Text></View>}
              </View>
              <Text style={styles.orderStatusText}>Dikemas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderStatusBtn} onPress={() => router.push({ pathname: "/list", params: { tab: "DIKIRIM" } })}>
              <View>
                <MaterialCommunityIcons name="truck-delivery-outline" size={28} color="#555" />
                {orderCounts.SHIPPING > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{orderCounts.SHIPPING}</Text></View>}
              </View>
              <Text style={styles.orderStatusText}>Dikirim</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderStatusBtn} onPress={() => router.push({ pathname: "/list", params: { tab: "SELESAI" } })}>
              <View>
                <MaterialCommunityIcons name="star-outline" size={28} color="#555" />
                {orderCounts.REVIEW > 0  && <View style={styles.badge}><Text style={styles.badgeTxt}>{orderCounts.REVIEW}</Text></View>}
              </View>
              <Text style={styles.orderStatusText}>Penilaian</Text>
            </TouchableOpacity>
          </View>
        </View> */}

        {/* Fitur Lainnya */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/favorit")}>
            <MaterialCommunityIcons name="heart-outline" size={22} color="#EF4444" />
            <Text style={styles.menuItemText}>Favorit Saya</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/chat")}>
            <MaterialCommunityIcons name="chat-processing-outline" size={22} color="#10B981" />
            <Text style={styles.menuItemText}>Chat dengan Admin</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/alamat")}>
            <MaterialCommunityIcons name="map-marker-outline" size={22} color="#EF4444" />
            <Text style={styles.menuItemText}>Alamat Saya</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/edit")}>
            <MaterialCommunityIcons name="account-edit-outline" size={22} color="#6366F1" />
            <Text style={styles.menuItemText}>Ubah Profil & Biodata</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/password")}>
            <MaterialCommunityIcons name="lock-reset" size={22} color="#F59E0B" />
            <Text style={styles.menuItemText}>Ganti Kata Sandi</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>Keluar Akun</Text>
        </TouchableOpacity>
        
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <UdinTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 25,
  },
  compactWalletBar: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginTop: 15,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  compactWalletItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  compactWalletText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 8,
  },
  compactDivider: {
    width: 1,
    height: "60%",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    alignSelf: "center",
  },
  headerTopRight: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 15,
  },
  iconBtn: {
    marginLeft: 15,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrapper: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  userInfo: {
    marginLeft: 15,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "700",
  },
  badgeContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 8,
    alignItems: "center",
  },
  statsText: {
    color: "#fff",
    fontSize: 12,
  },
  statsBold: {
    fontWeight: "700",
  },
  statsDivider: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    marginHorizontal: 5,
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    backgroundColor: "#fff",
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  sectionHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#777",
    marginRight: 2,
  },
  orderStatusRow: {
    flexDirection: "row",
    paddingVertical: 15,
    justifyContent: "space-around",
  },
  orderStatusBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  orderStatusText: {
    fontSize: 12,
    color: "#555",
    marginTop: 6,
  },
  badge: {
    position: "absolute",
    right: -6,
    top: -4,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  badgeTxt: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  walletRow: {
    flexDirection: "row",
    paddingVertical: 15,
    justifyContent: "space-around",
    alignItems: "center",
  },
  walletBtn: {
    alignItems: "center",
    flex: 1,
  },
  walletText: {
    fontSize: 12,
    color: "#555",
    marginTop: 4,
  },
  walletValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#222",
    marginTop: 2,
  },
  walletDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#e0e0e0",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  menuItemText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#333",
  },
  menuDivider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginLeft: 50,
  },
  logoutBtn: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#EF4444",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutBtnText: {
    color: "#EF4444",
    fontSize: 15,
    fontWeight: "600",
  },
});