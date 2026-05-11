import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Animated,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { loadProducts, saveProducts } from "../storage/productStorage";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function EditScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const item: any = route.params.item;

  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(item.price);
  const [stock, setStock] = useState(item.stock);
  const [image, setImage] = useState(item.image);
  const [desc, setDesc] = useState(item.desc);

  // Animasi fade in
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 550,
      useNativeDriver: true,
    }).start();
  }, []);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!res.canceled && res.assets && res.assets.length > 0)
      setImage(res.assets[0].uri);
  };

  const saveEdit = async () => {
    const products = await loadProducts();
    const updated = products.map((p) =>
      p.id === item.id ? { ...p, name, price, stock, image, desc } : p
    );

    await saveProducts(updated);
    navigation.goBack();
  };

  return (
    <ScrollView style={{ padding: 20 }}>
      <Animated.View style={{ opacity: fadeAnim }}>
        {/* Tombol Kembali */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color="#505FE1" />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>

        <Text style={styles.header}>Edit Produk</Text>

        <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.preview} />
          ) : (
            <Text style={styles.placeholder}>Pilih Gambar Produk</Text>
          )}
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.label}>Nama Produk</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan Nama Produk"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Harga</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan Harga"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />

          <Text style={styles.label}>Stock</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan Stock"
            keyboardType="numeric"
            value={stock}
            onChangeText={setStock}
          />

          <Text style={styles.label}>Deskripsi</Text>
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Masukkan Deskripsi"
            value={desc}
            onChangeText={setDesc}
            multiline
          />
        </View>

        <TouchableOpacity onPress={saveEdit} activeOpacity={0.85}>
          <LinearGradient
            colors={["#5f74ff", "#4651ff"]}
            style={styles.btn}
          >
            <Text style={styles.btnText}>Simpan Perubahan</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  backText: {
    marginLeft: 6,
    fontSize: 16,
    color: "#505FE1",
    fontWeight: "600",
  },
  header: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 25,
    textAlign: "center",
    color: "#222",
  },
  imageBox: {
    height: 190,
    borderRadius: 16,
    marginBottom: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f2ff",
    shadowColor: "#4d5cff",
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  preview: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },
  placeholder: {
    opacity: 0.7,
    fontSize: 14,
  },
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  label: {
    fontWeight: "600",
    color: "#555",
    marginBottom: 6,
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e1e1e1",
    marginBottom: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#fcfcff",
  },
  btn: {
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    elevation: 7,
  },
  btnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
});