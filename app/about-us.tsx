// app/AboutUsScreen.tsx
import Footer from "@/app/Footer";
import { ThemedText } from "@/components/ThemedText";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

const AboutUsScreen = () => {
  const router = useRouter();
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
        styles.wrapper,
        { backgroundColor: themeColor("#eee", "#121212") },
      ]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={styles.container}>
        {/* Custom Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: themeColor("#eee", "#1b1b1b"),
              borderBottomColor: themeColor("#fff", "#333"),
            },
          ]}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={themeColor("#000", "#fff")}
            />
          </TouchableOpacity>
          <ThemedText
            style={[styles.headerTitle, { color: themeColor("#000", "#fff") }]}
          >
            About TUTGuide
          </ThemedText>
        </View>

        {/* Content Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: themeColor("#fff", "#1b1b1b") },
          ]}
        >
          <ThemedText
            style={[styles.content, { color: themeColor("#000", "#ccc") }]}
          >
            TUTGuide is a mobile application designed to simplify student
            services at Tshwane University of Technology. It provides easy
            access to registration status, personal information management, and
            app guidance for students.
          </ThemedText>
          <ThemedText
            style={[styles.content, { color: themeColor("#000", "#ccc") }]}
          >
            Our goal is to make the TUT student experience smoother, faster, and
            more intuitive.
          </ThemedText>
        </View>
      </ScrollView>

      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  backButton: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
    marginRight: 35, // to center with back button
  },
  container: {
    padding: 10,
    paddingBottom: 100,
  },
  section: {
    padding: 20,
    margin: 10,
    borderRadius: 12,
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 10,
  },
});

export default AboutUsScreen;
