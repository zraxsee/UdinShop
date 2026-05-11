import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { loadNotifications, Notification } from "../storage/notifikasiStorage";

export default function NotificationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [notif, setNotif] = useState<Notification | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const all = await loadNotifications();
      const found = all.find(n => n.id === id);
      setNotif(found || null);
    };
    fetchData();
  }, [id]);

  if (!notif) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Notifikasi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.card}>
          <View style={styles.metaRow}>
            <View style={styles.senderBadge}>
              <Text style={styles.senderText}>{notif.sender}</Text>
            </View>
            <Text style={styles.dateText}>{new Date(notif.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
          </View>
          
          <Text style={styles.messageText}>{notif.message}</Text>
          
          <View style={styles.footer}>
            <MaterialCommunityIcons name="information-outline" size={16} color="#999" />
            <Text style={styles.footerText}>Notifikasi ini dikirim secara otomatis oleh sistem.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push("/home")}>
          <Text style={styles.actionBtnText}>Lanjut Belanja</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F9FAFB" },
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
  container: { flex: 1, padding: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 15,
  },
  senderBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  senderText: { color: "#38BDF8", fontSize: 12, fontWeight: "700" },
  dateText: { fontSize: 12, color: "#999" },
  messageText: {
    fontSize: 15,
    color: "#374151",
    lineHeight: 24,
    marginBottom: 25,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 8,
  },
  footerText: { fontSize: 11, color: "#999", marginLeft: 6 },
  actionBtn: {
    backgroundColor: "#38BDF8",
    marginTop: 30,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  actionBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
