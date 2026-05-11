import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { loadWallet, Wallet } from "../storage/walletStorage";

const { width } = Dimensions.get("window");

export default function MembershipScreen() {
  const router = useRouter();
  const [wallet, setWallet] = useState<Wallet | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const data = await loadWallet();
      setWallet(data);
    };
    fetch();
  }, []);

  const tiers = [
    { name: "Bronze", min: 0, color: "#CD7F32", desc: "Member baru Udin Shop." },
    { name: "Silver", min: 1000000, color: "#C0C0C0", desc: "Cashback 1.2% & Voucher Bulanan." },
    { name: "Gold", min: 5000000, color: "#FFD700", desc: "Cashback 2% & Gratis Ongkir Tanpa Min." },
    { name: "Platinum", min: 10000000, color: "#E5E4E2", desc: "Prioritas CS & Cashback 5% Sepuasnya." },
  ];

  const formatCurrency = (num: number) => {
    return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  if (!wallet) return null;

  const currentSpent = wallet.totalSpent || 0;
  const nextTier = tiers.find(t => t.min > currentSpent) || null;
  const progress = nextTier ? (currentSpent / nextTier.min) : 1;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loyalty Program</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Status Card */}
        <LinearGradient
          colors={["#1e293b", "#0f172a"]}
          style={styles.statusCard}
        >
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.cardLabel}>Level Saat Ini</Text>
              <Text style={styles.cardTier}>Member {wallet.membership}</Text>
            </View>
            <MaterialCommunityIcons name="shield-crown" size={50} color={tiers.find(t => t.name === wallet.membership)?.color || "#fff"} />
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>Total Belanja: {formatCurrency(currentSpent)}</Text>
              {nextTier && <Text style={styles.nextTierText}>Ke {nextTier.name}</Text>}
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
            </View>
            {nextTier && (
              <Text style={styles.hintText}>Belanja {formatCurrency(nextTier.min - currentSpent)} lagi untuk naik level!</Text>
            )}
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Tingkatan Member & Keuntungan</Text>
        
        {tiers.map((tier, idx) => (
          <View key={idx} style={[styles.tierItem, wallet.membership === tier.name && styles.activeTier]}>
            <View style={[styles.tierIcon, { backgroundColor: tier.color + '20' }]}>
              <MaterialCommunityIcons name="medal" size={24} color={tier.color} />
            </View>
            <View style={styles.tierInfo}>
              <View style={styles.tierHeader}>
                <Text style={styles.tierName}>{tier.name}</Text>
                <Text style={styles.tierMin}>Min. {formatCurrency(tier.min)}</Text>
              </View>
              <Text style={styles.tierDesc}>{tier.desc}</Text>
            </View>
            {wallet.membership === tier.name && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeText}>Aktif</Text>
              </View>
            )}
          </View>
        ))}

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#64748b" />
          <Text style={styles.infoBoxText}>Level member dihitung berdasarkan total belanja Anda menggunakan UdinPay selama bergabung bersama kami.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#1e293b" },
  container: { padding: 20 },
  statusCard: {
    borderRadius: 20,
    padding: 25,
    marginBottom: 30,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  cardLabel: { fontSize: 14, color: "#94a3b8" },
  cardTier: { fontSize: 28, fontWeight: "800", color: "#fff" },
  progressSection: {},
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressText: { color: "#f1f5f9", fontSize: 13, fontWeight: "600" },
  nextTierText: { color: "#94a3b8", fontSize: 12 },
  progressBarBg: {
    height: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#38BDF8",
  },
  hintText: {
    color: "#cbd5e1",
    fontSize: 11,
    marginTop: 10,
    fontStyle: "italic",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 20,
  },
  tierItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  activeTier: {
    borderColor: "#38BDF8",
    backgroundColor: "#f0f9ff",
  },
  tierIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  tierInfo: { flex: 1 },
  tierHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  tierName: { fontSize: 16, fontWeight: "700", color: "#1e293b" },
  tierMin: { fontSize: 12, color: "#64748b" },
  tierDesc: { fontSize: 13, color: "#475569", lineHeight: 18 },
  activeBadge: {
    backgroundColor: "#38BDF8",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: 10,
  },
  activeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  infoBox: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 12,
    color: "#64748b",
    marginLeft: 10,
    lineHeight: 18,
  },
});
