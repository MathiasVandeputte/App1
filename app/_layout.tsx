import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, usePathname, useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View, ImageBackground } from "react-native";

import { AppSettingsProvider, useAppSettings } from "../contexts/app-settings-context";

function HeaderLogo() {
  return (
    <View style={styles.logoWrap}>
      <Image source={require("../assets/images/logo.jpg")} style={styles.logo} />
      <Text style={styles.logoText}>SonicScan</Text>
    </View>
  );
}

type NavItemProps = {
  href: "/history" | "/listen" | "/profile" | "/contact";
  label: string;
  active: boolean;
};

function NavItem({ href, label, active }: NavItemProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(href)}
      style={active ? { ...styles.navPill, ...styles.navPillActive } : styles.navPill}
    >
      <Text style={active ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink}>
        {label}
      </Text>
    </Pressable>
  );
}

function HeaderNav() {
  const pathname = usePathname();
  const { language } = useAppSettings();

  const labels =
    language === "nl"
      ? { history: "Historiek", listen: "Luister", profile: "Profiel", contact: "Contact" }
      : { history: "History", listen: "Listen", profile: "Profile", contact: "Contact" };

  return (
    <View style={styles.navRow}>
      <NavItem href="/history" label={labels.history} active={pathname === "/history"} />
      <NavItem href="/listen" label={labels.listen} active={pathname === "/listen" || pathname === "/"} />
      <NavItem href="/profile" label={labels.profile} active={pathname === "/profile"} />
      <NavItem href="/contact" label={labels.contact} active={pathname === "/contact"} />
    </View>
  );
}

function RootStackLayout() {
  const pathname = usePathname();
  const { darkMode, language } = useAppSettings();
  const router = useRouter();

  return (
    <View style={styles.root}>
      {/* FULLSCREEN BACKGROUND */}
      <ImageBackground
        source={require("../assets/images/background.png")}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      >
        {/* OVERLAY */}
        <View
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: darkMode
                ? "rgba(5,8,20,0.85)"
                : "rgba(11,16,33,0.75)",
            },
          ]}
        />
      </ImageBackground>

      {/* STACK CONTENT */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: darkMode ? "#050814" : "#0B1021" },
          headerTintColor: "#F7F8FC",
          contentStyle: { backgroundColor: "transparent" }, // belangrijk!
          headerBackVisible: false,
          headerTitle: "",
          headerLeft: () => <HeaderLogo />,
          headerRight: () => <HeaderNav />,
        }}
      >
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="history" options={{ title: "History" }} />
        <Stack.Screen name="listen" options={{ title: "Listen" }} />
        <Stack.Screen name="profile" options={{ title: "Profile" }} />
        <Stack.Screen name="contact" options={{ title: "Contact" }} />
        <Stack.Screen
          name="settings"
          options={{ title: language === "nl" ? "Instellingen" : "Settings" }}
        />
      </Stack>

      {/* SETTINGS FAB */}
      {pathname !== "/settings" ? (
        <Pressable onPress={() => router.push("/settings")} style={styles.settingsFab}>
          <MaterialCommunityIcons name="cog" size={22} color="#F8FAFC" />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AppSettingsProvider>
      <RootStackLayout />
    </AppSettingsProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  logoWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  logoText: {
    color: "#F7F8FC",
    fontSize: 14,
    fontWeight: "700",
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "flex-end",
  },
  navPill: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  navPillActive: {
    backgroundColor: "rgba(148, 163, 184, 0.26)",
  },
  navLink: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "700",
  },
  navLinkActive: {
    color: "#F8FAFC",
  },
  settingsFab: {
    position: "absolute",
    right: 18,
    bottom: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
});