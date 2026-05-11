import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { loadUser, saveUser } from "../storage/userStorage";

export default function EditProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: "", bio: "", avatar: "" });

  useEffect(() => {
    const fetchData = async () => {
      const u = await loadUser();
      if (u) setProfile(u);
    };
    fetchData();
  }, []);

  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Izin Ditolak", "Maaf, kami butuh izin galeri untuk mengubah foto profil.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfile({ ...profile, avatar: result.assets[0].uri });
    }
  };

  const handleSave = async () => {
    if (!profile.name) {
      Alert.alert("Error", "Nama tidak boleh kosong.");
      return;
    }
    await saveUser(profile);
    Alert.alert("Sukses", "Profil berhasil diperbarui!");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ubah Profil</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Simpan</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image 
              source={{ uri: profile.avatar || "https://ui-avatars.com/api/?name=User&background=38BDF8&color=fff" }} 
              style={styles.avatar} 
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Ionicons name="camera" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={pickImage}>
            <Text style={styles.changeAvatarText}>Ubah Foto Profil</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <TextInput
            style={styles.input}
            value={profile.name}
            onChangeText={(t) => setProfile({ ...profile, name: t })}
            placeholder="Masukkan nama Anda"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bio / Deskripsi</Text>
          <TextInput
            style={[styles.input, { height: 100 }]}
            value={profile.bio}
            onChangeText={(t) => setProfile({ ...profile, bio: t })}
            placeholder="Tulis sedikit tentang Anda"
            multiline
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#f0f0f0" }]}
            value="user@udinshop.com"
            editable={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  saveText: { color: "#38BDF8", fontSize: 16, fontWeight: "700" },
  container: { flex: 1, padding: 20 },
  avatarSection: { alignItems: "center", marginBottom: 30 },
  avatarWrapper: { position: "relative" },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#eee" },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#38BDF8",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  changeAvatarText: { marginTop: 10, color: "#38BDF8", fontWeight: "600" },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: "#666", marginBottom: 8, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: "#333",
  },
});
