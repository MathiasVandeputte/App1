import { ReactNode } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";

import { useAppSettings } from "../contexts/app-settings-context";

type PageBackgroundProps = {
  children: ReactNode;
};

export default function PageBackground({ children }: PageBackgroundProps) {
  const { darkMode } = useAppSettings();

  return (
    <ImageBackground
      source={require("../assets/images/background.png")}
      style={styles.background}
      imageStyle={styles.backgroundImage}
    >
      <View style={[styles.overlay, darkMode ? styles.overlayDark : null]}>{children}</View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  backgroundImage: {
    resizeMode: "cover",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(238, 242, 247, 0.72)",
  },
  overlayDark: {
    backgroundColor: "rgba(11, 18, 32, 0.68)",
  },
});
