import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { StudyLogo } from "@/components/StudyLogo";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

const IndexScreen = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <StudyLogo size="large" />
        <Text style={styles.title}>StudyEye</Text>
        <Text style={styles.tagline}>Plan • Study • Achieve</Text>
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={styles.spinner}
        />
      </View>
    );
  }

  if (user) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/login" />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: Colors.text,
    marginTop: 8,
  },
  tagline: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  spinner: {
    marginTop: 28,
  },
});

export default IndexScreen;
