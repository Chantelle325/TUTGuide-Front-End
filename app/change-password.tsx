import { ThemedText } from "@/components/ThemedText";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import API from "./api";

export default function ChangePasswordScreen() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New password and confirm password do not match");
      return;
    }

    try {
      const response = await API.put("/users/update/profile", {
        currentPassword,
        newPassword,
      });

      if (response.data.success) {
        Alert.alert("Success", "Password changed successfully");
        router.back();
      } else {
        Alert.alert(
          "Error",
          response.data.message || "Failed to change password"
        );
      }
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      Alert.alert(
        "Error",
        err.response?.data?.message || "Something went wrong"
      );
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeColor("#fff", "#121212") },
      ]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { marginTop: 60 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={themeColor("#000", "#fff")}
          />
        </TouchableOpacity>
        <ThemedText
          style={[styles.headerTitle, { color: themeColor("#000", "#fff") }]}
        >
          Change Password
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View
          style={[
            styles.inputContainer,
            {
              borderColor: themeColor("#ccc", "#555"),
              backgroundColor: themeColor("#f5f5f5", "#1b1b1b"),
            },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={themeColor("#000", "#fff")}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={[styles.input, { color: themeColor("#000", "#ccc") }]}
            placeholder="Current Password"
            placeholderTextColor={themeColor("#888", "#aaa")}
            secureTextEntry={!showPassword}
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
        </View>

        <View
          style={[
            styles.inputContainer,
            {
              borderColor: themeColor("#ccc", "#555"),
              backgroundColor: themeColor("#f5f5f5", "#1b1b1b"),
            },
          ]}
        >
          <Ionicons
            name="lock-open-outline"
            size={20}
            color={themeColor("#000", "#fff")}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={[styles.input, { color: themeColor("#000", "#ccc") }]}
            placeholder="New Password"
            placeholderTextColor={themeColor("#888", "#aaa")}
            secureTextEntry={!showPassword}
            value={newPassword}
            onChangeText={setNewPassword}
          />
        </View>

        <View
          style={[
            styles.inputContainer,
            {
              borderColor: themeColor("#ccc", "#555"),
              backgroundColor: themeColor("#f5f5f5", "#1b1b1b"),
            },
          ]}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={themeColor("#000", "#fff")}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={[styles.input, { color: themeColor("#000", "#ccc") }]}
            placeholder="Confirm New Password"
            placeholderTextColor={themeColor("#888", "#aaa")}
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Ionicons
            name={showPassword ? "eye-off" : "eye"}
            size={22}
            color={themeColor("#000", "#fff")}
          />
          <ThemedText
            style={{ marginLeft: 8, color: themeColor("#000", "#fff") }}
          >
            {showPassword ? "Hide Passwords" : "Show Passwords"}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: themeColor("#000", "#fff") },
          ]}
          onPress={handleChangePassword}
        >
          <ThemedText style={styles.buttonText}>Update Password</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 22, fontWeight: "700", textAlign: "center" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 15,
  },
  input: { flex: 1, fontSize: 16 },
  eyeButton: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  button: { padding: 15, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
