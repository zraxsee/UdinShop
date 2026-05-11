import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Dimensions,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { loadWallet, updateBalance, Transaction } from "../storage/walletStorage";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function UdinPayScreen() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");

  useFocusEffect(
    useCallback(() => {
      fetchWallet();
    }, [])
  );

  const fetchWallet = async () => {
    const wallet = await loadWallet();
    setBalance(wallet.balance);
    setTransactions(wallet.transactions);
  };

  const handleWithdraw = async () => {
    setShowWithdrawModal(true);
    setWithdrawAmount("");
  };

  const confirmWithdraw = async () => {
    const val = parseInt(withdrawAmount || "0");
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Masukkan jumlah yang valid");
      return;
    }
    if (val > balance) {
      Alert.alert("Gagal", "Saldo tidak mencukupi");
      return;
    }

    try {
      await updateBalance(val, "Penarikan Dana", "OUT");
      setShowWithdrawModal(false);
      Alert.alert("Sukses", `Penarikan ${formatCurrency(val)} sedang diproses.`);
      fetchWallet();
    } catch (e: any) {
      Alert.alert("Gagal", e.message);
    }
  };

  const formatCurrency = (num: number) => {
    return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handleTopUp = async () => {
    try {
      await updateBalance(100000, "Top Up Saldo", "IN");
      Alert.alert("Sukses", "Top Up Rp100.000 berhasil!");
      fetchWallet();
    } catch (e) {}
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.txCard}>
      <View style={[styles.txIcon, { backgroundColor: item.type === "IN" ? "#ECFDF5" : "#FEF2F2" }]}>
        <MaterialCommunityIcons 
          name={item.type === "IN" ? "arrow-bottom-left" : "arrow-top-right"} 
          size={22} 
          color={item.type === "IN" ? "#10B981" : "#EF4444"} 
        />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txDesc}>{item.description}</Text>
        <Text style={styles.txDate}>{item.date}</Text>
      </View>
      <Text style={[styles.txAmount, { color: item.type === "IN" ? "#10B981" : "#333" }]}>
        {item.type === "IN" ? "+" : "-"}{formatCurrency(item.amount)}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={["#1C69F6", "#38BDF8"]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Udin Pay</Text>
          <TouchableOpacity onPress={() => Alert.alert("UdinPay", "Dompet Digital Terpercaya!")}>
            <Ionicons name="information-circle-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.cardWrapper}>
          <LinearGradient
            colors={["#0f172a", "#334155"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardContainer}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardBrand}>UDINPAY</Text>
              <MaterialCommunityIcons name="contactless-payment" size={24} color="rgba(255,255,255,0.5)" />
            </View>
            
            <View style={styles.cardChipWrapper}>
              <View style={styles.cardChip} />
            </View>

            <View style={styles.cardBalanceWrapper}>
              <Text style={styles.cardBalanceLabel}>Total Saldo</Text>
              <Text style={styles.cardBalanceValue}>{formatCurrency(balance)}</Text>
            </View>

            <View style={styles.cardBottom}>
              <Text style={styles.cardNumber}>**** **** **** {Math.floor(1000 + Math.random() * 9000)}</Text>
              <MaterialCommunityIcons name="visa" size={32} color="rgba(255,255,255,0.8)" />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleTopUp}>
            <View style={styles.actionIcon}>
              <Ionicons name="add-circle" size={26} color="#fff" />
            </View>
            <Text style={styles.actionText}>Top Up</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleWithdraw}>
            <View style={[styles.actionIcon, { backgroundColor: "#F59E0B" }]}>
              <Ionicons name="arrow-up-circle" size={26} color="#fff" />
            </View>
            <Text style={styles.actionText}>Tarik</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert("Scan", "Fitur bayar QRIS!")}>
            <View style={[styles.actionIcon, { backgroundColor: "#10B981" }]}>
              <Ionicons name="qr-code" size={24} color="#fff" />
            </View>
            <Text style={styles.actionText}>Bayar</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Withdrawal Modal */}
      <Modal visible={showWithdrawModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.withdrawBox}>
            <Text style={styles.modalTitle}>Tarik Saldo</Text>
            <Text style={styles.modalSub}>Tarik dana ke rekening bank terdaftar Anda.</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputPrefix}>Rp</Text>
              <TextInput
                style={styles.withdrawInput}
                placeholder="0"
                keyboardType="number-pad"
                value={withdrawAmount}
                onChangeText={setWithdrawAmount}
                autoFocus
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]} 
                onPress={() => setShowWithdrawModal(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.confirmBtn]} 
                onPress={confirmWithdraw}
              >
                <Text style={styles.confirmText}>Konfirmasi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="history" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Belum ada transaksi</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingTop: 10,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#fff" },
  balanceContainer: {
    alignItems: "center",
  },
  balanceLabel: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 5 },
  balanceValue: { fontSize: 32, fontWeight: "800", color: "#fff", marginBottom: 25 },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  actionBtn: { alignItems: "center" },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  historySection: {
    flex: 1,
    padding: 20,
    marginTop: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#333", marginBottom: 20 },
  txCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  txIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 15, fontWeight: "600", color: "#333" },
  txDate: { fontSize: 12, color: "#888", marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: "700" },
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyText: { color: "#999", marginTop: 10 },
  cardWrapper: {
    paddingVertical: 10,
  },
  cardContainer: {
    width: width - 40,
    height: 200,
    borderRadius: 20,
    padding: 20,
    justifyContent: "space-between",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardBrand: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 2,
  },
  cardChipWrapper: {
    marginTop: 10,
  },
  cardChip: {
    width: 45,
    height: 35,
    backgroundColor: "#FCD34D",
    borderRadius: 8,
  },
  cardBalanceWrapper: {
    marginTop: 10,
  },
  cardBalanceLabel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    marginBottom: 4,
  },
  cardBalanceValue: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardNumber: {
    color: "#fff",
    fontSize: 16,
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  actionIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: "#1C69F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  withdrawBox: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
  },
  modalSub: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 5,
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 15,
    paddingHorizontal: 20,
    width: "100%",
    height: 60,
    marginBottom: 25,
  },
  inputPrefix: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginRight: 5,
  },
  withdrawInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
  },
  modalActions: {
    flexDirection: "row",
    gap: 15,
  },
  modalBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#f1f5f9",
  },
  confirmBtn: {
    backgroundColor: "#1e293b",
  },
  cancelText: {
    color: "#475569",
    fontWeight: "600",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});
