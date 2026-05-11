import React, { useCallback, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { loadNotifications, markAsRead, Notification } from "../storage/notifikasiStorage";
import UdinTabBar from "../components/UdinTabBar";

export default function Notifikasi() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await loadNotifications();
    setNotifications(data);
  };

  const handlePress = async (notif: Notification) => {
    await markAsRead(notif.id);
    loadData();

    // Smart navigation based on orderId or message
    if (notif.orderId) {
      router.push({ pathname: "/order-detail", params: { id: notif.orderId, type: "active" } });
    } else if (notif.message.toLowerCase().includes("pesanan") || notif.message.toLowerCase().includes("memesan")) {
      router.push({ pathname: "/list", params: { tab: "DIKEMAS" } });
    } else {
      router.push({ pathname: "/notif-detail", params: { id: notif.id } });
    }
  };

  const renderItem = ({ item }: { item: Notification }) => {
    return (
      <TouchableOpacity 
        style={[styles.card, !item.read && styles.unreadCard]} 
        onPress={() => handlePress(item)}
      >
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={item.read ? ["#E5E7EB", "#D1D5DB"] : ["#38BDF8", "#1C69F6"]}
            style={styles.notifIcon}
          >
            <MaterialCommunityIcons 
              name={item.message.includes("Pesanan") ? "package-variant" : "bell-outline"} 
              size={24} 
              color="#fff" 
            />
          </LinearGradient>
        </View>
        <View style={styles.contentContainer}>
          <Text style={styles.senderText}>{item.sender}</Text>
          <Text style={styles.messageText} numberOfLines={2}>{item.message}</Text>
          <Text style={styles.dateText}>{new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' })}</Text>
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifikasi</Text>
      </View>

      {/* List */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="bell-off-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada notifikasi</Text>
          </View>
        )}
      />

      {/* Bottom Navigation */}
      <UdinTabBar />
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
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: "#f2f2f2",
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
  },
  listContainer: {
    padding: 15,
    paddingBottom: 100, // Space for floating bottom bar
  },
  card: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    alignItems: "center",
  },
  unreadCard: {
    backgroundColor: "#f0f8ff",
    borderColor: "#38BDF8",
  },
  iconContainer: {
    marginRight: 15,
  },
  notifIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: {
    flex: 1,
  },
  senderText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  dateText: {
    fontSize: 12,
    color: "#999",
    marginTop: 6,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#38BDF8",
    marginLeft: 10,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    marginTop: 10,
  },
});
