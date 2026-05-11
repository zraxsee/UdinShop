import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { loadProducts, saveProducts } from "../storage/productStorage";
import UdinTabBar from "../components/UdinTabBar";

const formatCurrency = (num: number) => {
  if (!num) return "-";
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function BarangScreen() {
  const navigation = useNavigation();
  const [products, setProducts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const router = useRouter();

  const tambah = () => router.push("/tambah");

  useEffect(() => {
    const fokus = navigation.addListener("focus", async () => {
      const data = await loadProducts();
      setProducts(data);
    });
    return fokus;
  }, []);

  const deleteProduct = async () => {
    const updated = products.filter((p) => p.id !== deleteId);
    setProducts(updated);
    await saveProducts(updated);
    setShowModal(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f6ff" }}>
      <View style={styles.header}>
        <Text style={styles.title}>Barang</Text>

        <TouchableOpacity style={styles.btnTambah} onPress={tambah}>
          <Text style={styles.btnTambahText}>+ Tambah</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={{ padding: 12 }}>
        {products.map((item) => (
          <View key={item.id} style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.stock}>Stock: {item.stock}</Text>
              <Text style={styles.price}>{formatCurrency(item.price)}</Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("edit", { item })}
              >
                <Text style={styles.edit}>EDIT</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setDeleteId(item.id);
                  setShowModal(true);
                }}
              >
                <Text style={styles.delete}>DELETE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>Hapus produk ini?</Text>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalYes} onPress={deleteProduct}>
                <Text style={{ color: "#fff", fontWeight: "bold" }}>Hapus</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalNo}
                onPress={() => setShowModal(false)}
              >
                <Text style={{ fontWeight: "bold" }}>Batal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <UdinTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  title: { fontSize: 24, fontWeight: "700", color: "#222" },

  btnTambah: {
    backgroundColor: "#5a6bff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 4,
    shadowColor: "#5a6bff",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },

  btnTambahText: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  card: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 14,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  image: {
    width: 75,
    height: 75,
    borderRadius: 12,
    marginRight: 12,
  },

  name: { fontWeight: "800", fontSize: 16, color: "#333" },
  stock: { color: "#666", marginTop: 2 },
  price: { color: "#ff3333", marginTop: 6, fontWeight: "bold", fontSize: 15 },

  edit: { color: "#4f6cff", marginBottom: 12, fontWeight: "bold" },
  delete: { color: "red", fontWeight: "bold" },

  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    backgroundColor: "#fff",
    padding: 22,
    width: "75%",
    borderRadius: 16,
    elevation: 8,
  },

  modalText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
  },

  modalBtns: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  modalYes: {
    backgroundColor: "#ff4444",
    paddingVertical: 8,
    paddingHorizontal: 25,
    borderRadius: 12,
  },

  modalNo: {
    borderWidth: 1,
    borderColor: "#777",
    paddingVertical: 8,
    paddingHorizontal: 25,
    borderRadius: 12,
  },
});