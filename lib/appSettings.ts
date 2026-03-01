import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_KEY = "sonicscan.settings.v1";

export type AppLanguage = "en" | "nl";

export type AppSettings = {
  darkMode: boolean;
  language: AppLanguage;
};

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  language: "en",
};

export async function loadAppSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      darkMode: Boolean(parsed.darkMode),
      language: parsed.language === "nl" ? "nl" : "en",
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveAppSettings(next: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}
