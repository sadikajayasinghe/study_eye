import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useLoader } from "@/hooks/useLoader";
import { useTasks } from "@/hooks/useTasks";
import { logout, updateStudentName } from "@/service/auth.service";

const ProfileScreen = () => {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { tasks } = useTasks();
  const { showLoader, hideLoader } = useLoader();

  const [showDetails, setShowDetails] = useState(false);
  const [nameInput, setNameInput] = useState(user?.displayName || "");

  const studentName = user?.displayName?.trim() || "Student";
  const studentEmail = user?.email || "student@study.com";
  const completedCount = tasks.filter((t) => t.isCompleted).length;

  const handleUpdateName = async () => {
    if (!nameInput.trim()) {
      Alert.alert("Validation", "Name cannot be empty.");
      return;
    }

    try {
      showLoader();
      await updateStudentName(nameInput);
      refreshUser();
      Alert.alert("Updated", "Your profile name has been updated.");
    } catch {
      Alert.alert("Error", "Could not update your name.");
    } finally {
      hideLoader();
    }
  };

  const handleAboutApp = () => {
    Alert.alert(
      "About StudyEye",
      "StudyEye v1.0.0\n\nA student study task and deadline management app built with React Native Expo and Firebase."
    );
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            showLoader();
            await logout();
            router.replace("/login");
          } catch {
            Alert.alert("Error", "Failed to logout.");
          } finally {
            hideLoader();
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={() => setShowDetails((prev) => !prev)}>
          <MaterialIcons name="settings" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatarCircle}>
            <MaterialIcons name="person" size={56} color={Colors.primary} />
          </View>
          <View style={styles.verifiedBadge}>
            <MaterialIcons name="verified" size={20} color={Colors.primary} />
          </View>
        </View>

        <Text style={styles.name}>{studentName}</Text>
        <Text style={styles.email}>{studentEmail}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: Colors.success }]}>
              {completedCount}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: Colors.warning }]}>
              {tasks.length - completedCount}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      </View>

      <View style={styles.menuList}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            setNameInput(studentName);
            setShowDetails((prev) => !prev);
          }}
        >
          <View style={styles.menuLeft}>
            <MaterialIcons name="person" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>My Details</Text>
          </View>
          <MaterialIcons
            name={showDetails ? "expand-less" : "chevron-right"}
            size={22}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>

        {showDetails && (
          <View style={styles.detailsBox}>
            <Text style={styles.detailsLabel}>Full Name</Text>
            <TextInput
              style={styles.detailsInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Enter full name"
              placeholderTextColor={Colors.textSecondary}
            />
            <Text style={styles.detailsLabel}>Email</Text>
            <Text style={styles.detailsValue}>{studentEmail}</Text>

            <TouchableOpacity
              style={styles.updateBtn}
              onPress={handleUpdateName}
            >
              <Text style={styles.updateBtnText}>Save Name</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.menuItem} onPress={handleAboutApp}>
          <View style={styles.menuLeft}>
            <MaterialIcons
              name="info-outline"
              size={22}
              color={Colors.primary}
            />
            <Text style={styles.menuText}>About App</Text>
          </View>
          <MaterialIcons
            name="chevron-right"
            size={22}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 12,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 2,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },
  email: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginTop: 18,
    width: "100%",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  menuList: {
    gap: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 16,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  detailsBox: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  detailsLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  detailsInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 15,
    color: Colors.text,
    marginBottom: 4,
  },
  detailsValue: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 6,
  },
  updateBtn: {
    backgroundColor: Colors.primary,
    height: 42,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
  updateBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dangerBg,
    borderRadius: 14,
    height: 52,
    gap: 8,
    marginTop: 6,
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 16,
    fontWeight: "700",
  },
});

export default ProfileScreen;
