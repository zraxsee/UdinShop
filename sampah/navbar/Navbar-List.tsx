import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Navbar() {
  const navigation = useNavigation();

  return (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => navigation.navigate("barang")}
      >
        <MaterialCommunityIcons name="cube-outline" size={22} color="#666" />
        <Text style={styles.tabLabelGray}>Barang</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => navigation.navigate("list")}
      >
        <MaterialCommunityIcons
          name="view-list-outline"
          size={22}
          color="#4b4bff"
        />
        <Text style={styles.tabLabel}>List</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => navigation.navigate("home")}
      >
        <MaterialCommunityIcons name="home-outline" size={22} color="#666" />
        <Text style={styles.tabLabelGray}>Beranda</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => navigation.navigate("pesanan")}
      >
        <MaterialCommunityIcons name="cart-outline" size={22} color="#666" />
        <Text style={styles.tabLabelGray}>Pesanan</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => navigation.navigate("saya")}
      >
        <MaterialCommunityIcons
          name="account-circle-outline"
          size={22}
          color="#666"
        />
        <Text style={styles.tabLabelGray}>Saya</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 12,
    height: 62,
    backgroundColor: "#fff",
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e6e6e6",
    elevation: 6,
  },
  tabBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 11,
    color: "#4b4bff",
    marginTop: 2,
  },
  tabLabelGray: {
    fontSize: 11,
    color: "#777",
    marginTop: 2,
  },
});
