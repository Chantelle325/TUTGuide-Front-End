// components/Footer.tsx
import { ThemedText } from "@/components/ThemedText";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

type TabRoute = "/signin" | "/Report" | "/profile";

const tabs: {
  name: string;
  route: TabRoute;
  icon: keyof typeof Feather.glyphMap;
}[] = [
  { name: "Map", route: "/signin", icon: "map-pin" },
  { name: "Report", route: "/Report", icon: "message-square" },
  { name: "Account", route: "/profile", icon: "user" },
];

export default function Footer() {
  const router = useRouter();
  const pathname = usePathname(); // current route
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  const themeColor = (light: string, dark: string) =>
    darkModeEnabled ? dark : light;

  useEffect(() => {
    const loadPreferences = async () => {
      const dark = await AsyncStorage.getItem("darkModeEnabled");
      setDarkModeEnabled(dark === "true");
    };
    loadPreferences();
  }, []);

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: themeColor("#fff", "#121212"),
          borderTopColor: themeColor("#ddd", "#333"),
        },
      ]}
    >
      {tabs.map((tab) => {
        const isActive = pathname === tab.route;

        return (
          <TouchableOpacity
            key={tab.route}
            style={[
              styles.tab,
              isActive && {
                borderBottomColor: themeColor("#000", "#fff"),
                borderBottomWidth: 3,
              },
            ]}
            onPress={() => router.push(tab.route)}
          >
            <View style={styles.tabContent}>
              <Feather
                name={tab.icon}
                size={24}
                color={
                  isActive
                    ? themeColor("#000", "#fff")
                    : themeColor("#9fc3c3", "#888")
                }
              />
              <ThemedText
                style={[
                  styles.tabText,
                  {
                    color: isActive
                      ? themeColor("#000", "#fff")
                      : themeColor("#9fc3c3", "#888"),
                  },
                ]}
              >
                {tab.name}
              </ThemedText>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 5,
    borderTopWidth: 2,
  },
  tab: { alignItems: "center", padding: 10, flex: 1 },
  tabContent: { alignItems: "center" },
  tabText: { fontWeight: "bold", fontSize: 14, textTransform: "uppercase" },
});
