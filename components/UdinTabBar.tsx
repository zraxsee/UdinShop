import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function UdinTabBar() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    { name: "home", icon: "home-outline", activeIcon: "home", route: "/home" },
    { name: "list", icon: "clipboard-text-outline", activeIcon: "clipboard-text", route: "/list" },
    { name: "pesanan", icon: "cart-outline", activeIcon: "cart", route: "/pesanan" },
    { name: "notifikasi", icon: "bell-outline", activeIcon: "bell", route: "/notifikasi" },
    { name: "saya", icon: "account-outline", activeIcon: "account", route: "/saya" },
  ];

  return (
    <View style={styles.tabBarWrapper}>
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const isActive = pathname === tab.route;
          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabBtn}
              onPress={() => {
                if (!isActive) router.replace(tab.route as any);
              }}
            >
              <MaterialCommunityIcons
                name={isActive ? (tab.activeIcon as any) : (tab.icon as any)}
                size={isActive ? 28 : 24}
                color={isActive ? "#38BDF8" : "#666"}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
    backgroundColor: "transparent",
  },
  tabBar: {
    flexDirection: "row",
    height: 55,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#555",
    alignItems: "center",
    justifyContent: "space-around",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  tabBtn: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
});
