import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import { AppLanguage, loadAppSettings, saveAppSettings } from "../lib/appSettings";

type AppSettingsContextValue = {
  darkMode: boolean;
  language: AppLanguage;
  setDarkMode: (value: boolean) => void;
  setLanguage: (value: AppLanguage) => void;
};

const AppSettingsContext = createContext<AppSettingsContextValue | undefined>(undefined);

type AppSettingsProviderProps = {
  children: ReactNode;
};

export function AppSettingsProvider({ children }: AppSettingsProviderProps) {
  const [darkMode, setDarkModeState] = useState(false);
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    void (async () => {
      const loaded = await loadAppSettings();
      setDarkModeState(loaded.darkMode);
      setLanguageState(loaded.language);
    })();
  }, []);

  const setDarkMode = (value: boolean) => {
    setDarkModeState(value);
    void saveAppSettings({ darkMode: value, language });
  };

  const setLanguage = (value: AppLanguage) => {
    setLanguageState(value);
    void saveAppSettings({ darkMode, language: value });
  };

  const value = useMemo(
    () => ({
      darkMode,
      language,
      setDarkMode,
      setLanguage,
    }),
    [darkMode, language]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error("useAppSettings must be used inside AppSettingsProvider");
  }
  return context;
}
