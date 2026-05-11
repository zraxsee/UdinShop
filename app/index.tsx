import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { loadUser, loginUser, checkBiometricSupport, loginWithBiometrics } from "../storage/password";
import { useFonts, GreatVibes_400Regular } from "@expo-google-fonts/great-vibes";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

export default function Login() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  const [loadingScreen, setLoadingScreen] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);

  let [fontsLoaded] = useFonts({
    GreatVibes_400Regular,
  });

  useEffect(() => {
    const initApp = async () => {
      try {
        const user = await loadUser();
        if (user) {
          router.replace("/home");
          return;
        }

        const bioSupport = await checkBiometricSupport();
        setBiometricAvailable(!!bioSupport);
      } catch (e) {}
      setLoadingScreen(false);
    };
    initApp();
  }, []);

  const handleBiometricLogin = async () => {
    setErrorMessage("");
    try {
      const success = await loginWithBiometrics();
      if (success) {
        router.replace("/home");
      } else {
        setErrorMessage("Autentikasi biometrik dibatalkan.");
      }
    } catch (e: any) {
      setErrorMessage(e.message || "Gagal biometrik.");
    }
  };

  const handleLogin = async () => {
    if (btnLoading) return;
    setErrorMessage("");

    if (!username.trim() || !password.trim()) {
      setErrorMessage("Isi username dan password terlebih dahulu!");
      return;
    }

    setBtnLoading(true);

    try {
      const isSuccess = await loginUser(username.trim(), password.trim(), false);

      if (!isSuccess) {
        setErrorMessage("Username atau password salah!");
        setBtnLoading(false);
        return;
      }

      router.replace("/home");
    } catch (err) {
      console.log("Login Error:", err);
      setErrorMessage("Terjadi kesalahan saat login.");
    } finally {
      setBtnLoading(false);
    }
  };

  if (loadingScreen || !fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#219AD6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background SVG Waves */}
      <View style={styles.bgContainer}>
        <Svg height="380" width="100%" viewBox="0 0 400 350" preserveAspectRatio="none" style={styles.topWave}>
          <Defs>
            <LinearGradient id="grad" x1="0%" y1="100%" x2="0%" y2="0%">
              <Stop offset="0%" stopColor="#8BEDFA" />
              <Stop offset="100%" stopColor="#1C69F6" />
            </LinearGradient>
          </Defs>
          {/* Cyan Back Layer */}
          <Path d="M0,0 L400,0 L400,165 C280,-10, 150,340, 0,220 Z" fill="#9FEFFA" />
          {/* Dark Blue Middle Layer */}
          <Path d="M0,0 L400,0 L400,155 C280,-20, 150,330, 0,210 Z" fill="#1A71DB" />
          {/* Gradient Front Layer */}
          <Path d="M0,0 L400,0 L400,145 C280,-30, 150,320, 0,200 Z" fill="url(#grad)" />
        </Svg>
        
        <Svg height="150" width="100%" viewBox="0 0 400 150" preserveAspectRatio="none" style={styles.bottomWave}>
          {/* Dark Blue Back Layer */}
          <Path d="M0,150 L400,150 L400,40 C280,140, 120,-10, 0,60 Z" fill="#1A71DB" />
          {/* Light Cyan Front Layer */}
          <Path d="M0,150 L400,150 L400,50 C280,150, 120,0, 0,70 Z" fill="#8BEDFA" />
        </Svg>
      </View>

      <Text style={styles.shopTitle}>UDIN SHOP</Text>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.formContainer}>
          <Text style={styles.title}>Login</Text>

          {/* Username */}
          <Text style={styles.label}>Username</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Masukan Username"
              placeholderTextColor="#A2DFF6"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Masukan Password"
              placeholderTextColor="#A2DFF6"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 10 }}>
              <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={22} color="#5DC6EA" />
            </TouchableOpacity>
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <View style={styles.btnRow}>
            {biometricAvailable && (
              <TouchableOpacity style={styles.biometricBtn} onPress={handleBiometricLogin}>
                <MaterialCommunityIcons name="fingerprint" size={28} color="#fff" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.button, btnLoading && { opacity: 0.6 }]}
              onPress={handleLogin}
              disabled={btnLoading}
            >
              {btnLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => router.push("/register")} style={styles.registerLink}>
            <Text style={styles.registerText}>Register</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  bgContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  topWave: {
    position: "absolute",
    top: 0,
    width: "100%",
  },
  bottomWave: {
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  shopTitle: {
    position: "absolute",
    top: 60,
    alignSelf: "center",
    fontSize: 55,
    color: "#fff",
    fontFamily: "GreatVibes_400Regular",
    textShadowColor: "rgba(0,0,0,0.15)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    zIndex: 10,
    elevation: 10,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 240,
    paddingBottom: 100,
    alignItems: "center",
    paddingHorizontal: 30,
  },
  formContainer: {
    paddingHorizontal: 30,
    width: "100%",
    maxWidth: 400,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingVertical: 30,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 48,
    color: "#219AD6",
    marginBottom: 20,
    fontWeight: "400",
  },
  label: {
    fontSize: 16,
    color: "#219AD6",
    marginBottom: 5,
    marginLeft: 5,
  },
  inputWrapper: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 18,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: "#E1F5FE",
    shadowColor: "#219AD6",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    shadowOffset: { width: 0, height: 4 },
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  input: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  forgotText: {
    color: "#219AD6",
    fontSize: 14,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rememberText: {
    color: "#219AD6",
    marginLeft: 8,
    fontSize: 14,
  },
  errorText: {
    color: "#ff3b30",
    textAlign: "center",
    marginBottom: 15,
    fontWeight: "bold",
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 10,
  },
  biometricBtn: {
    backgroundColor: "#1C69F6",
    padding: 10,
    borderRadius: 15,
    marginRight: 15,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  button: {
    paddingHorizontal: 45,
    paddingVertical: 14,
    backgroundColor: "#8CE6F9",
    borderRadius: 25,
    alignItems: "center",
    shadowColor: "#219AD6",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buttonText: {
    color: "#219AD6",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  registerLink: {
    marginTop: 20,
    alignSelf: "flex-start",
  },
  registerText: {
    color: "#219AD6",
    fontSize: 16,
  },
});