import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";


const firebaseConfig = {
  apiKey: "AIzaSyDWTqui1QmIWnjBWu-4dRnguasgGjBQb6k",
  authDomain: "study-eye-5dc50.firebaseapp.com",
  projectId: "study-eye-5dc50",
  storageBucket: "study-eye-5dc50.firebasestorage.app",
  messagingSenderId: "414191097220",
  appId: "1:414191097220:web:54e57310e5e9babc5e39d1",
  measurementId: "G-8Z1VSNDKT8"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

const getReactNativePersistenceFn = (
  firebaseAuth as unknown as {
    getReactNativePersistence?: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
  }
).getReactNativePersistence;

let authInstance: firebaseAuth.Auth;
if (Platform.OS === "web" || !getReactNativePersistenceFn) {
  authInstance = firebaseAuth.getAuth(app);
} else {
  try {
    authInstance = firebaseAuth.initializeAuth(app, {
      persistence: getReactNativePersistenceFn(AsyncStorage),
    });
  } catch {
    authInstance = firebaseAuth.getAuth(app);
  }
}

export const auth = authInstance;
export const db = getFirestore(app);
