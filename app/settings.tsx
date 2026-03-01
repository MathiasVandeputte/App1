import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import PageBackground from "../components/page-background";
import { AppLanguage } from "../lib/appSettings";
import { useAppSettings } from "../contexts/app-settings-context";

export default function SettingsScreen() {
  const { darkMode, language, setDarkMode, setLanguage } = useAppSettings();

  const copy =
    language === "nl"
      ? {
          title: "Instellingen",
          subtitle: "Pas je appvoorkeuren aan.",
          darkMode: "Donkere modus",
          language: "Taal",
          english: "Engels",
          dutch: "Nederlands",
        }
      : {
          title: "Settings",
          subtitle: "Adjust your app preferences.",
          darkMode: "Dark mode",
          language: "Language",
          english: "English",
          dutch: "Dutch",
        };

  const setLang = (next: AppLanguage) => {
    if (language !== next) {
      setLanguage(next);
    }
  };

  return (
    <PageBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Text style={styles.heading}>{copy.title}</Text>
          <Text style={styles.subtitle}>{copy.subtitle}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>{copy.darkMode}</Text>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: "#CBD5E1", true: "#34D399" }}
              thumbColor="#F8FAFC"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{copy.language}</Text>
          <View style={styles.languageRow}>
            <Pressable
              onPress={() => setLang("en")}
              style={[styles.langButton, language === "en" ? styles.langButtonActive : null]}
            >
              <Text style={[styles.langButtonText, language === "en" ? styles.langButtonTextActive : null]}>
                {copy.english}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLang("nl")}
              style={[styles.langButton, language === "nl" ? styles.langButtonActive : null]}
            >
              <Text style={[styles.langButtonText, language === "nl" ? styles.langButtonTextActive : null]}>
                {copy.dutch}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </PageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 32,
    gap: 14,
  },
  headerCard: {
    backgroundColor: "#0B1021",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  subtitle: {
    fontSize: 15,
    color: "#CBD5E1",
    lineHeight: 22,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    gap: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "700",
  },
  languageRow: {
    flexDirection: "row",
    gap: 10,
  },
  langButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    paddingVertical: 11,
    alignItems: "center",
  },
  langButtonActive: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  langButtonText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "700",
  },
  langButtonTextActive: {
    color: "#F8FAFC",
  },
});
