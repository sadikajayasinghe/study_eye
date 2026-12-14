import { Redirect, Stack } from "expo-router";
import React from "react";
import { useAuth } from "@/hooks/useAuth";

const AuthLayout = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Redirect href="/home" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
};

export default AuthLayout;
