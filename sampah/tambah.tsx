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
import { saveProducts, loadProducts } from "../storage/productStorage";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function TambahScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");
  const [desc, setDesc] = useState("");

  // Animasi hidup
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 550,
      useNativeDriver: true,
    }).start();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const addProduct = async () => {
    if (!name || !price || !stock || !image) return;

    const products = await loadProducts();

    const newProduct = {
      id: Date.now().toString(),
      name,
      price,
      stock,
      image,
      desc,
    };

    const updated = [...products, newProduct];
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

        <Text style={styles.header}>Tambah Produk</Text>

        {/* Image Picker */}
        <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.preview} />
          ) : (
            <Text style={styles.placeholder}>Masukkan Gambar Produk</Text>
          )}
        </TouchableOpacity>

        {/* Card */}
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Masukan Nama Produk"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Masukan Harga"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />

          <TextInput
            style={styles.input}
            placeholder="Masukan Stock"
            keyboardType="numeric"
            value={stock}
            onChangeText={setStock}
          />

          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Masukan Deskripsi"
            value={desc}
            onChangeText={setDesc}
            multiline
          />
        </View>

        {/* Tombol Tambah */}
        <TouchableOpacity onPress={addProduct} activeOpacity={0.85}>
          <LinearGradient colors={["#5f74ff", "#4651ff"]} style={styles.btn}>
            <Text style={styles.btnText}>Tambah</Text>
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
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 25,
    textAlign: "center",
    color: "#1B1D4D",
    letterSpacing: 0.5,
  },
  imageBox: {
    height: 210,
    borderRadius: 20,
    marginBottom: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F1F3FF",
    borderWidth: 1,
    borderColor: "#E7E9FF",
    shadowColor: "#2F3DFF",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  preview: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  placeholder: {
    opacity: 0.6,
    fontSize: 15,
    color: "#7C7DAA",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 22,
    marginBottom: 25,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    borderWidth: 1,
    borderColor: "#F1F1F7",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E6E8FB",
    marginBottom: 18,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FAFAFF",
    fontSize: 15,
    color: "#3A3C63",
    shadowColor: "#8F9BFF",
    shadowOpacity: 0.09,
    shadowRadius: 12,
    elevation: 2,
  },
  btn: {
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#4F5CFF",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  btnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});