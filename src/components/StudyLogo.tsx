import MaterialIcons from "@react-native-vector-icons/material-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Colors } from "@/constants/theme";

interface StudyLogoProps {
  size?: "large" | "medium";
}

export const StudyLogo = ({ size = "medium" }: StudyLogoProps) => {
  const isLarge = size === "large";

  return (
    <View style={[styles.container, isLarge && styles.containerLarge]}>
      <View style={[styles.capBadge, isLarge && styles.capBadgeLarge]}>
        <MaterialIcons
          name="school"
          size={isLarge ? 56 : 40}
          color={Colors.primary}
        />
      </View>
      <MaterialIcons
        name="menu-book"
        size={isLarge ? 36 : 26}
        color={Colors.primary}
        style={styles.bookIcon}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  containerLarge: {
    marginBottom: 20,
  },
  capBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  capBadgeLarge: {
    width: 108,
    height: 108,
    borderRadius: 54,
  },
  bookIcon: {
    marginTop: -12,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 6,
  },
});
