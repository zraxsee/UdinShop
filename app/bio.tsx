import React, { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { loadUser, saveUser } from "../storage/userStorage";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function EditBio() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");

  // Load user
  useEffect(() => {
    loadUser().then((u) => {
      if (!u) {
        router.replace("/");
        return;
      }
      setName(u.name);
      setBio(u.bio);
      setAvatar(u.avatar);
    });
  }, []);

  // Pick image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  // Save
  const saveData = async () => {
    const updated = { name, bio, avatar };
    await saveUser(updated);
    Alert.alert("Success", "Profil berhasil diperbarui!");
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <MaterialCommunityIcons name="arrow-left" size={22} color="#505FE1" />
        <Text style={styles.backText}>Kembali</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Ubah Profil</Text>

      <TouchableOpacity onPress={pickImage} style={{ alignItems: "center" }}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        <Text style={styles.editPhoto}>Ubah Foto Profil</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Nama Lengkap"
        placeholderTextColor="#aaa"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={[styles.input, { height: 120 }]}
        placeholder="Bio"
        placeholderTextColor="#aaa"
        multiline
        value={bio}
        onChangeText={setBio}
      />

      <TouchableOpacity style={styles.button} onPress={saveData}>
        <Text style={styles.buttonText}>Simpan</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
    backgroundColor: "#f5f6ff",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backText: {
    marginLeft: 6,
    fontSize: 16,
    color: "#505FE1",
    fontWeight: "600",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#323A9E",
    marginBottom: 25,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 8,
  },
  editPhoto: {
    color: "#505FE1",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  input: {
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 16,
    fontSize: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 2,
  },
  button: {
    backgroundColor: "#505FE1",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#505FE1",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
});