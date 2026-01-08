import Footer from "@/app/Footer";
import { ThemedText } from "@/components/ThemedText";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import React, { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from "react-native";
import API from "./api";

const ProfileScreen = () => {
  const router = useRouter();
  const { name: paramName, email: paramEmail } = useLocalSearchParams();

  const [userData, setUserData] = useState({
    _id: "",
    name: "",
    email: "",
    profileImage: null as string | null,
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [darkModeEnabled, setdarkModeEnabled] = useState(false);
  const [clickSound, setClickSound] = useState<Audio.Sound | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: "",
    message: "",
    confirmText: "",
    cancelText: "",
    confirmAction: () => {},
    type: "info" as "info" | "danger",
  });

  // Helper function for colors
  const themeColor = (lightColor: string, darkColor: string) =>
    darkModeEnabled ? darkColor : lightColor;

  useEffect(() => {
    fetchUserDetails();
    loadPreferences();
    setupSound();

    return () => {
      unloadSound();
    };
  }, []);

  const loadPreferences = async () => {
    const voice = await AsyncStorage.getItem("voiceEnabled");
    const sound = await AsyncStorage.getItem("soundEnabled");
    const dark = await AsyncStorage.getItem("darkModeEnabled");

    if (voice !== null) setVoiceEnabled(voice === "true");
    if (sound !== null) setSoundEnabled(sound === "true");
    if (dark !== null) setdarkModeEnabled(dark === "true");
  };

  const setupSound = async () => {
    await loadSound();
  };

  const fetchUserDetails = async () => {
    try {
      const response = await API.get("/users/details");
      if (response.data.success) {
        const user = response.data.user;
        setUserData({
          _id: user.email,
          name: user.fullName,
          email: user.email,
          profileImage: user.profileImage || null,
        });
        setProfileImage(user.profileImage || null);
      }
    } catch (err) {
      console.error("Failed to fetch user details:", err);
    }
  };

  const loadSound = async () => {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/click.wav")
    );
    setClickSound(sound);
  };

  const unloadSound = async () => {
    if (clickSound) await clickSound.unloadAsync();
  };

  const handleClick = async (callback?: () => void) => {
    if (soundEnabled && clickSound) await clickSound.replayAsync();
    if (callback) callback();
  };

  const pickImage = async () => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        showModal({
          title: "Permission Required",
          message: "Camera roll permission needed!",
          confirmText: "OK",
          cancelText: "",
          confirmAction: () => {},
          type: "info",
        });
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const selectedImage = result.assets[0].uri;
      setProfileImage(selectedImage);
      uploadProfileImage(selectedImage);
      handleClick();
    }
  };

  const uploadProfileImage = async (uri: string) => {
    const formData = new FormData();
    const fileName = uri.split("/").pop() || "profile.jpg";
    const fileType = `image/${fileName.split(".").pop() || "jpeg"}`;

    formData.append("profilePic", {
      uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
      name: fileName,
      type: fileType,
    } as any);

    try {
      const response = await API.put("/users/update/profilePic", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        setUserData({
          ...userData,
          profileImage: response.data.user.profileImage,
        });
        showModal({
          title: "Success",
          message: "Profile picture updated!",
          confirmText: "OK",
          cancelText: "",
          confirmAction: () => {},
          type: "info",
        });
      } else {
        showModal({
          title: "Error",
          message: response.data.message || "Failed to upload image",
          confirmText: "OK",
          cancelText: "",
          confirmAction: () => {},
          type: "danger",
        });
      }
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      showModal({
        title: "Error",
        message: err.response?.data?.message || "Something went wrong",
        confirmText: "OK",
        cancelText: "",
        confirmAction: () => {},
        type: "danger",
      });
    }
  };

  const showModal = (config: typeof modalConfig) => {
    setModalConfig(config);
    setModalVisible(true);
  };

  const handleLogout = () => {
    showModal({
      title: "Logging Out",
      message: "Are you sure you want to log out?",
      confirmText: "Log Out",
      cancelText: "Cancel",
      type: "danger",
      confirmAction: () => router.replace("/"),
    });
  };

  const handleDeleteProfile = () => {
    Speech.speak("Warning! Your profile will be permanently deleted.");
    showModal({
      title: "Delete Account",
      message:
        "This action will permanently remove your account and all data. Are you sure you want to continue?",
      confirmText: "Yes, Delete",
      cancelText: "Cancel",
      type: "danger",
      confirmAction: async () => {
        try {
          const response = await API.delete("/users/delete");
          if (response.data.message) router.replace("/");
        } catch (err: any) {
          console.error(err);
        }
      },
    });
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={{ flex: 1, backgroundColor: themeColor("#fff", "#121212") }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View
            style={[
              styles.header,
              {
                backgroundColor: themeColor("#fff", "#121212"),
                borderBottomColor: themeColor("#eee", "#333"),
              },
            ]}
          >
            <ThemedText
              style={[
                styles.headerTitle,
                { color: themeColor("#000", "#fff") },
              ]}
            >
              Profile
            </ThemedText>
          </View>

          {/* PROFILE IMAGE */}
          <View
            style={[
              styles.profileSection,
              { backgroundColor: themeColor("#f5f5f5", "#1b1b1b") },
            ]}
          >
            <View style={styles.imageContainer}>
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                />
              ) : (
                <View
                  style={[
                    styles.profileImage,
                    styles.placeholderContainer,
                    { backgroundColor: themeColor("#ddd", "#333") },
                  ]}
                >
                  <Ionicons
                    name="person"
                    size={50}
                    color={themeColor("#888", "#ccc")}
                  />
                </View>
              )}
              <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
                <Ionicons name="camera" size={20} color="white" />
              </TouchableOpacity>
            </View>
            <ThemedText
              style={[styles.userName, { color: themeColor("#000", "#fff") }]}
            >
              {userData.name}
            </ThemedText>
          </View>

          {/* PERSONAL INFO */}
          <View
            style={[
              styles.section,
              { backgroundColor: themeColor("#f5f5f5", "#1b1b1b") },
            ]}
          >
            <ThemedText
              style={[
                styles.sectionTitle,
                { color: themeColor("#000", "#fff") },
              ]}
            >
              Personal Info
            </ThemedText>
            {/* Name */}
            <TouchableOpacity
              style={styles.infoRow}
              onPress={() =>
                router.push({
                  pathname: "/edit-profile",
                  params: { name: userData.name, email: userData.email },
                })
              }
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={themeColor("#000", "#fff")}
                  style={{ marginRight: 10 }}
                />
                <ThemedText
                  style={[
                    styles.infoLabel,
                    { color: themeColor("#333", "#ccc") },
                  ]}
                >
                  Name
                </ThemedText>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <ThemedText
                  style={[
                    styles.infoValue,
                    { color: themeColor("#555", "#ccc") },
                  ]}
                >
                  {userData.name}
                </ThemedText>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={themeColor("#888", "#fff")}
                  style={{ marginLeft: 5 }}
                />
              </View>
            </TouchableOpacity>

            {/* Email */}
            <TouchableOpacity style={styles.infoRow}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={themeColor("#000", "#fff")}
                  style={{ marginRight: 10 }}
                />
                <ThemedText
                  style={[
                    styles.infoLabel,
                    { color: themeColor("#333", "#ccc") },
                  ]}
                >
                  Email
                </ThemedText>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <ThemedText
                  style={[
                    styles.infoValue,
                    { color: themeColor("#555", "#ccc") },
                  ]}
                >
                  {userData.email}
                </ThemedText>
              </View>
            </TouchableOpacity>

            {/* Change Password */}
            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => router.push("./change-password")}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={themeColor("#000", "#fff")}
                  style={{ marginRight: 10 }}
                />
                <ThemedText
                  style={[
                    styles.infoLabel,
                    { color: themeColor("#333", "#ccc") },
                  ]}
                >
                  Change Password
                </ThemedText>
              </View>
              <View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={themeColor("#888", "#fff")}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* SETTINGS */}
          <View
            style={[
              styles.section,
              { backgroundColor: themeColor("#f5f5f5", "#1b1b1b") },
            ]}
          >
            <ThemedText
              style={[
                styles.sectionTitle,
                { color: themeColor("#000", "#fff") },
              ]}
            >
              App Settings
            </ThemedText>
            <View style={styles.switchRow}>
              <ThemedText
                style={[
                  styles.switchLabel,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                Voice Guidance
              </ThemedText>
              <Switch
                value={voiceEnabled}
                onValueChange={(val) => {
                  setVoiceEnabled(val);
                  AsyncStorage.setItem("voiceEnabled", val.toString());
                }}
                thumbColor={
                  voiceEnabled ? "#4CAF50" : themeColor("#f4f3f4", "#555")
                }
                trackColor={{
                  true: themeColor("#ccc", "#555"),
                  false: themeColor("#ccc", "#444"),
                }}
              />
            </View>
            <View style={styles.switchRow}>
              <ThemedText
                style={[
                  styles.switchLabel,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                App Sounds
              </ThemedText>
              <Switch
                value={soundEnabled}
                onValueChange={(val) => {
                  setSoundEnabled(val);
                  AsyncStorage.setItem("soundEnabled", val.toString());
                }}
                thumbColor={
                  soundEnabled ? "#4CAF50" : themeColor("#f4f3f4", "#555")
                }
                trackColor={{
                  true: themeColor("#ccc", "#555"),
                  false: themeColor("#ccc", "#444"),
                }}
              />
            </View>
            <View style={styles.switchRow}>
              <ThemedText
                style={[
                  styles.switchLabel,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                Dark Mode
              </ThemedText>
              <Switch
                value={darkModeEnabled}
                onValueChange={(val) => {
                  setdarkModeEnabled(val);
                  AsyncStorage.setItem("darkModeEnabled", val.toString());
                }}
                thumbColor={
                  darkModeEnabled ? "#4CAF50" : themeColor("#f4f3f4", "#555")
                }
                trackColor={{
                  true: themeColor("#ccc", "#555"),
                  false: themeColor("#ccc", "#444"),
                }}
              />
            </View>
          </View>

          {/* ABOUT & ACTIONS */}
          <View
            style={[
              styles.section,
              { backgroundColor: themeColor("#f5f5f5", "#1b1b1b") },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.smallButton,
                {
                  marginBottom: 10,
                  backgroundColor: themeColor("#f5f5f5", "#222"),
                },
              ]}
              onPress={() => router.push("/about-us")}
            >
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={themeColor("#000", "#fff")}
                style={{ marginRight: 10 }}
              />
              <ThemedText
                style={[
                  styles.smallButtonText,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                About Us
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.smallButton,
                { backgroundColor: themeColor("#f5f5f5", "#222") },
              ]}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={20}
                color={themeColor("#000", "#fff")}
                style={{ marginRight: 10 }}
              />
              <ThemedText
                style={[
                  styles.smallButtonText,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                Log Out
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.smallButton, { backgroundColor: "#ffe5e5" }]}
              onPress={handleDeleteProfile}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color="red"
                style={{ marginRight: 10 }}
              />
              <ThemedText style={[styles.smallButtonText, { color: "red" }]}>
                Delete Account
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <Footer />

        {/* --- CUSTOM MODAL --- */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContainer,
                {
                  backgroundColor: themeColor("#fff", "#1b1b1b"),
                  borderColor: themeColor("#000", "#555"),
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.modalTitle,
                  { color: themeColor("#000", "#fff") },
                ]}
              >
                {modalConfig.title}
              </ThemedText>
              <ThemedText
                style={[
                  styles.modalMessage,
                  { color: themeColor("#333", "#ccc") },
                ]}
              >
                {modalConfig.message}
              </ThemedText>
              <View style={styles.modalButtons}>
                {modalConfig.cancelText ? (
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: "#ccc" }]}
                    onPress={() => setModalVisible(false)}
                  >
                    <ThemedText>{modalConfig.cancelText}</ThemedText>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    modalConfig.type === "danger" && { backgroundColor: "red" },
                  ]}
                  onPress={() => {
                    modalConfig.confirmAction();
                    setModalVisible(false);
                  }}
                >
                  <ThemedText style={{ color: "black" }}>
                    {modalConfig.confirmText}
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 50, paddingBottom: 20, borderBottomWidth: 1 },
  smallButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  smallButtonText: { fontSize: 14, fontWeight: "500" },
  headerTitle: { fontSize: 22, fontWeight: "700", textAlign: "center" },
  profileSection: {
    alignItems: "center",
    padding: 20,
    margin: 10,
    borderRadius: 12,
  },
  imageContainer: { position: "relative", marginBottom: 15 },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderContainer: { justifyContent: "center", alignItems: "center" },
  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 0,
    backgroundColor: "#000",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  userName: { fontSize: 20, fontWeight: "600" },
  section: { padding: 20, margin: 10, borderRadius: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginBottom: 10 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  infoLabel: { fontSize: 16, fontWeight: "500" },
  infoValue: { fontSize: 16 },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  switchLabel: { fontSize: 16, fontWeight: "500" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 10 },
  modalMessage: { fontSize: 16, marginBottom: 20 },
  modalButtons: { flexDirection: "row", justifyContent: "flex-end" },
  modalButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 10,
    backgroundColor: "#eee",
  },
});

export default ProfileScreen;
