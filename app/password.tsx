import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { logoutUser, verifyOldPassword, updatePassword } from "../storage/password";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({ old: "", new: "", confirm: "" });

  const handleUpdate = async () => {
    let newErrors = { old: "", new: "", confirm: "" };
    let hasError = false;

    if (!oldPass) {
      newErrors.old = "Kata sandi lama wajib diisi.";
      hasError = true;
    }
    if (!newPass) {
      newErrors.new = "Kata sandi baru wajib diisi.";
      hasError = true;
    } else {
      if (newPass.length < 6) {
        newErrors.new = "Minimal 6 karakter.";
        hasError = true;
      } else if (newPass.length > 20) {
        newErrors.new = "Maksimal 20 karakter.";
        hasError = true;
      } else if (!/\d/.test(newPass) || !/[a-zA-Z]/.test(newPass)) {
        newErrors.new = "Harus kombinasi huruf & angka.";
        hasError = true;
      } else if (newPass === oldPass) {
        newErrors.new = "Tidak boleh sama dengan kata sandi lama.";
        hasError = true;
      }
    }

    if (newPass !== confirmPass) {
      newErrors.confirm = "Konfirmasi kata sandi tidak cocok.";
      hasError = true;
    }

    setErrors(newErrors);
    if (hasError) return;

    try {
      const isOldCorrect = await verifyOldPassword(oldPass);
      if (!isOldCorrect) {
        setErrors({ ...newErrors, old: "Kata sandi lama tidak sesuai dengan akun Anda." });
        return;
      }

      await updatePassword(newPass);
      await logoutUser();
      Alert.alert("Sukses", "Ubah password berhasil");
      router.replace("/");
    } catch (e: any) {
      Alert.alert("Terjadi Kesalahan", e.message || "Gagal memperbarui kata sandi.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ganti Kata Sandi</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.infoBox}>
            <Ionicons name="shield-checkmark" size={40} color="#38BDF8" />
            <Text style={styles.infoTitle}>Amankan Akun Anda</Text>
            <Text style={styles.infoDesc}>Gunakan kombinasi huruf dan angka agar kata sandi Anda lebih kuat dan aman.</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Kata Sandi Lama</Text>
            <View style={[styles.inputWrapper, errors.old ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                value={oldPass}
                onChangeText={(t) => { setOldPass(t); setErrors({ ...errors, old: "" }); }}
                secureTextEntry={!showOld}
                placeholder="Masukkan kata sandi saat ini"
              />
              <TouchableOpacity onPress={() => setShowOld(!showOld)}>
                <Ionicons name={showOld ? "eye-off-outline" : "eye-outline"} size={20} color="#888" />
              </TouchableOpacity>
            </View>
            {errors.old ? <Text style={styles.errorText}>{errors.old}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Kata Sandi Baru</Text>
            <View style={[styles.inputWrapper, errors.new ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                value={newPass}
                onChangeText={(t) => { setNewPass(t); setErrors({ ...errors, new: "" }); }}
                secureTextEntry={!showNew}
                placeholder="Minimal 6 karakter"
              />
              <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                <Ionicons name={showNew ? "eye-off-outline" : "eye-outline"} size={20} color="#888" />
              </TouchableOpacity>
            </View>
            {errors.new ? <Text style={styles.errorText}>{errors.new}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Konfirmasi Kata Sandi Baru</Text>
            <View style={[styles.inputWrapper, errors.confirm ? styles.inputError : null]}>
              <TextInput
                style={styles.input}
                value={confirmPass}
                onChangeText={(t) => { setConfirmPass(t); setErrors({ ...errors, confirm: "" }); }}
                secureTextEntry={!showConfirm}
                placeholder="Ulangi kata sandi baru"
              />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                <Ionicons name={showConfirm ? "eye-off-outline" : "eye-outline"} size={20} color="#888" />
              </TouchableOpacity>
            </View>
            {errors.confirm ? <Text style={styles.errorText}>{errors.confirm}</Text> : null}
          </View>

          <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
            <Text style={styles.updateBtnText}>Perbarui Kata Sandi</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  container: { padding: 25 },
  infoBox: {
    alignItems: "center",
    marginBottom: 35,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginTop: 15,
  },
  infoDesc: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: "#444", marginBottom: 8, fontWeight: "600" },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: "#F9FAFB",
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#333",
  },
  updateBtn: {
    backgroundColor: "#38BDF8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    elevation: 2,
    shadowColor: "#38BDF8",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  updateBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  inputError: {
    borderColor: "#EF4444",
  },
});