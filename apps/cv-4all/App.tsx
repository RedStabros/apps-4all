import "./global.css";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import "@apps4all/i18n";
import MainScreen from "./src/screens/MainScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <MainScreen />
    </SafeAreaProvider>
  );
}

