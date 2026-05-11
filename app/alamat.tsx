import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { loadAddresses, saveAddresses, Address, addAddress } from "../storage/addressStorage";

export default function AlamatScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "",
    receiver: "",
    phone: "",
    detail: "",
    isDefault: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const data = await loadAddresses();
    setAddresses(data);
  };

  const handleAdd = async () => {
    if (!newAddr.label.trim()) {
      Alert.alert("Label Kosong", "Mohon isi label alamat (contoh: Rumah atau Kantor).");
      return;
    }
    if (newAddr.receiver.trim().length < 3) {
      Alert.alert("Nama Penerima", "Nama penerima terlalu pendek (minimal 3 karakter).");
      return;
    }
    if (newAddr.receiver.trim().length > 30) {
      Alert.alert("Nama Penerima", "Nama penerima terlalu panjang (maksimal 30 karakter).");
      return;
    }
    const phoneClean = newAddr.phone.replace(/[^0-9]/g, '');
    if (phoneClean.length < 9) {
      Alert.alert("Nomor Telepon", "Nomor telepon terlalu pendek (minimal 9 digit).");
      return;
    }
    if (phoneClean.length > 15) {
      Alert.alert("Nomor Telepon", "Nomor telepon terlalu panjang (maksimal 15 digit).");
      return;
    }
    if (newAddr.detail.trim().length < 10) {
      Alert.alert("Alamat Detail", "Mohon isi alamat lengkap (minimal 10 karakter).");
      return;
    }
    if (newAddr.detail.trim().length > 200) {
      Alert.alert("Alamat Detail", "Alamat terlalu panjang (maksimal 200 karakter).");
      return;
    }
    
    await addAddress(newAddr);
    setShowModal(false);
    setNewAddr({ label: "", receiver: "", phone: "", detail: "", isDefault: false });
    fetchData();
  };

  const deleteAddress = async (id: string) => {
    const updated = addresses.filter(a => a.id !== id);
    await saveAddresses(updated);
    fetchData();
  };

  const setDefault = async (id: string) => {
    const updated = addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    }));
    await saveAddresses(updated);
    fetchData();
  };

  const renderItem = ({ item }: { item: Address }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.labelBadge}>
          <Text style={styles.labelText}>{item.label}</Text>
        </View>
        {item.isDefault && <Text style={styles.defaultText}>Utama</Text>}
      </View>
      <Text style={styles.receiver}>{item.receiver} | {item.phone}</Text>
      <Text style={styles.detail}>{item.detail}</Text>
      
      <View style={styles.cardFooter}>
        {!item.isDefault && (
          <TouchableOpacity style={styles.actionBtn} onPress={() => setDefault(item.id)}>
            <Text style={[styles.actionBtnText, { color: "#10B981" }]}>Jadikan Utama</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.actionBtn, { marginLeft: 15 }]} onPress={() => Alert.alert("Fitur Ubah", "Fitur ubah segera hadir!")}>
          <Text style={styles.actionBtnText}>Ubah</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { marginLeft: 15 }]} onPress={() => deleteAddress(item.id)}>
          <Text style={[styles.actionBtnText, { color: "#FF4757" }]}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alamat Saya</Text>
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Ionicons name="add" size={28} color="#38BDF8" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="map-marker-off-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada alamat tersimpan</Text>
            <TouchableOpacity style={styles.addFirstBtn} onPress={() => setShowModal(true)}>
              <Text style={styles.addFirstBtnText}>Tambah Alamat Baru</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Modal Tambah Alamat */}
      <Modal visible={showModal} animationType="slide" transparent={true}>
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tambah Alamat Baru</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Label Alamat (ex: Rumah, Kantor)"
              value={newAddr.label}
              onChangeText={(t) => setNewAddr({ ...newAddr, label: t })}
            />
            <TextInput
              style={styles.input}
              placeholder="Nama Penerima"
              value={newAddr.receiver}
              onChangeText={(t) => setNewAddr({ ...newAddr, receiver: t })}
            />
            <TextInput
              style={styles.input}
              placeholder="Nomor Telepon"
              keyboardType="phone-pad"
              value={newAddr.phone}
              onChangeText={(t) => setNewAddr({ ...newAddr, phone: t })}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Detail Alamat (Jalan, No Rumah, Kelurahan)"
              multiline
              value={newAddr.detail}
              onChangeText={(t) => setNewAddr({ ...newAddr, detail: t })}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
              <Text style={styles.saveBtnText}>Simpan Alamat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  listContent: { padding: 15 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  labelBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 10,
  },
  labelText: { color: "#38BDF8", fontSize: 11, fontWeight: "700" },
  defaultText: { color: "#EF4444", fontSize: 11, fontWeight: "600" },
  receiver: { fontSize: 15, fontWeight: "600", color: "#333", marginBottom: 5 },
  detail: { fontSize: 13, color: "#666", lineHeight: 18 },
  cardFooter: {
    flexDirection: "row",
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
  },
  actionBtnText: { color: "#38BDF8", fontSize: 14, fontWeight: "600" },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: { fontSize: 16, color: "#999", marginTop: 15 },
  addFirstBtn: {
    backgroundColor: "#38BDF8",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 20,
  },
  addFirstBtnText: { color: "#fff", fontWeight: "700" },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: "#38BDF8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
