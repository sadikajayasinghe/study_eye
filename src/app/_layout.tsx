import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "@/constants/theme";
import { AuthProvider } from "@/context/AuthContext";
import { LoaderProvider } from "@/context/LoaderContext";
import { TaskProvider } from "@/context/TaskContext";

const RootLayout = () => {
  return (
    <LoaderProvider>
      <AuthProvider>
        <TaskProvider>
          <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <Slot />
          </SafeAreaView>
        </TaskProvider>
      </AuthProvider>
    </LoaderProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});

export default RootLayout;
