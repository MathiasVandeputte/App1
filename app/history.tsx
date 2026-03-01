import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import PageBackground from "../components/page-background";
import { useAppSettings } from "../contexts/app-settings-context";
import {
  clearSongHistory,
  getSongHistory,
  removeSongFromHistory,
  SongHistoryItem,
} from "../lib/songHistory";

function formatDate(iso: string) {
  const date = new Date(iso);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function HistoryScreen() {
  const { darkMode } = useAppSettings();
  const router = useRouter();
  const [items, setItems] = useState<SongHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    const history = await getSongHistory();
    setItems(history);
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadHistory();
    }, [loadHistory])
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;

    return items.filter((item) => {
      const title = item.title?.toLowerCase() ?? "";
      const artist = item.artist?.toLowerCase() ?? "";
      const album = item.album?.toLowerCase() ?? "";
      return title.includes(q) || artist.includes(q) || album.includes(q);
    });
  }, [items, searchQuery]);

  const onClear = () => {
    Alert.alert("Clear history", "Are you sure you want to remove all saved songs?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          void (async () => {
            await clearSongHistory();
            setItems([]);
          })();
        },
      },
    ]);
  };

  const onDeleteItem = (id: string) => {
    Alert.alert("Delete song", "Are you sure you want to remove this song from history?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void (async () => {
            await removeSongFromHistory(id);
            setItems((prev) => prev.filter((item) => item.id !== id));
          })();
        },
      },
    ]);
  };

  const openInSpotify = async (item: SongHistoryItem) => {
    const query = encodeURIComponent(`${item.title} ${item.artist}`);
    const spotifyAppUrl = `spotify:search:${query}`;
    const spotifyWebUrl = `https://open.spotify.com/search/${query}`;

    try {
      const canOpenApp = await Linking.canOpenURL(spotifyAppUrl);
      if (canOpenApp) {
        await Linking.openURL(spotifyAppUrl);
        return;
      }
      await Linking.openURL(spotifyWebUrl);
    } catch {
      Alert.alert("Could not open Spotify", "Please try again.");
    }
  };

  return (
    <PageBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.headerPanel}>
          <Text style={styles.heading}>History</Text>
          <Text style={styles.subtitle}>Overview of previously recognized songs.</Text>
        </View>

        <View style={StyleSheet.flatten([styles.searchWrap, darkMode ? styles.darkCard : null])}>
          <MaterialCommunityIcons name="magnify" size={19} color={darkMode ? "#CBD5E1" : "#64748B"} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by title, artist or album"
            placeholderTextColor={darkMode ? "#94A3B8" : "#94A3B8"}
            style={StyleSheet.flatten([styles.searchInput, darkMode ? styles.darkText : null])}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <MaterialCommunityIcons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          ) : null}
        </View>

        {isLoading ? <ActivityIndicator size="large" color={darkMode ? "#E2E8F0" : "#0B1021"} /> : null}

        {!isLoading && items.length === 0 ? (
          <View style={StyleSheet.flatten([styles.emptyCard, darkMode ? styles.darkCard : null])}>
            <Text style={StyleSheet.flatten([styles.emptyTitle, darkMode ? styles.darkText : null])}>No results yet</Text>
            <Text style={StyleSheet.flatten([styles.emptyText, darkMode ? styles.darkSubtext : null])}>
              Once you recognize songs in Listen, you can display them here as history.
            </Text>
            <Pressable
              onPress={() => router.push("/listen")}
              style={StyleSheet.flatten([styles.ctaButton, darkMode ? styles.darkButton : null])}
            >
              <Text style={styles.ctaText}>Go to Listen</Text>
            </Pressable>
          </View>
        ) : null}

        {!isLoading && items.length > 0 ? (
          <>
            <View style={styles.actionsRow}>
              <View style={StyleSheet.flatten([styles.countBadge, darkMode ? styles.darkCard : null])}>
                <Text style={StyleSheet.flatten([styles.countText, darkMode ? styles.darkText : null])}>
                  {items.length} saved song{items.length === 1 ? "" : "s"}
                </Text>
              </View>
              <Pressable
                style={StyleSheet.flatten([styles.clearButton, darkMode ? styles.darkButton : null])}
                onPress={onClear}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </Pressable>
            </View>

            {filteredItems.length === 0 ? (
              <View style={StyleSheet.flatten([styles.noMatchCard, darkMode ? styles.darkCard : null])}>
                <Text style={StyleSheet.flatten([styles.noMatchTitle, darkMode ? styles.darkText : null])}>No matches found</Text>
                <Text style={StyleSheet.flatten([styles.noMatchText, darkMode ? styles.darkSubtext : null])}>Try a different keyword.</Text>
              </View>
            ) : null}

            {filteredItems.map((item) => {
              const canOpenSpotify = Boolean(item.title?.trim() && item.artist?.trim());

              return (
                <View key={item.id} style={StyleSheet.flatten([styles.songCard, darkMode ? styles.darkCard : null])}>
                  <Text style={StyleSheet.flatten([styles.songTitle, darkMode ? styles.darkText : null])}>{item.title}</Text>
                  <Text style={StyleSheet.flatten([styles.songArtist, darkMode ? styles.darkSubtext : null])}>{item.artist}</Text>

                  {item.album ? (
                    <View style={styles.metaRow}>
                      <Text style={StyleSheet.flatten([styles.metaLabel, darkMode ? styles.darkMuted : null])}>Album</Text>
                      <Text style={StyleSheet.flatten([styles.songMeta, darkMode ? styles.darkSubtext : null])}>{item.album}</Text>
                    </View>
                  ) : null}

                  <View style={styles.bottomRow}>
                    <View style={styles.recognizedBlock}>
                      <Text style={StyleSheet.flatten([styles.metaLabel, darkMode ? styles.darkMuted : null])}>Recognized</Text>
                      <Text style={StyleSheet.flatten([styles.songMeta, darkMode ? styles.darkSubtext : null])}>{formatDate(item.recognizedAt)}</Text>
                    </View>

                    <View style={styles.actionsGroup}>
                      <Pressable
                        onPress={() => void openInSpotify(item)}
                        disabled={!canOpenSpotify}
                        style={StyleSheet.flatten([
                          styles.spotifyIconButton,
                          !canOpenSpotify ? styles.spotifyIconButtonDisabled : null,
                        ])}
                      >
                        <MaterialCommunityIcons name="spotify" size={24} color="#FFFFFF" />
                      </Pressable>
                      <Pressable
                        onPress={() => onDeleteItem(item.id)}
                        style={styles.deleteIconButton}
                      >
                        <MaterialCommunityIcons name="trash-can-outline" size={21} color="#FFFFFF" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        ) : null}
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
  headerPanel: {
    backgroundColor: "#0B1021",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#F8FAFC",
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 15,
    color: "#CBD5E1",
    lineHeight: 22,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCE3EE",
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#0F172A",
    paddingVertical: 0,
  },
  emptyCard: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 18,
    gap: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#475569",
  },
  ctaButton: {
    marginTop: 4,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  ctaText: {
    color: "#F8FAFC",
    fontWeight: "700",
    fontSize: 14,
  },
  actionsRow: {
    marginTop: 2,
    marginBottom: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  countBadge: {
    backgroundColor: "rgba(255,255,255,0.82)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  countText: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "700",
  },
  clearButton: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  clearButtonText: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "700",
  },
  noMatchCard: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
  },
  noMatchTitle: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "700",
  },
  noMatchText: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 2,
  },
  songCard: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  songTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 24,
  },
  songArtist: {
    fontSize: 15,
    color: "#334155",
    fontWeight: "700",
    marginBottom: 2,
  },
  metaRow: {
    gap: 2,
  },
  metaLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  songMeta: {
    fontSize: 16,
    color: "#475569",
    lineHeight: 22,
  },
  bottomRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  recognizedBlock: {
    flex: 1,
    gap: 2,
  },
  actionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deleteIconButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  spotifyIconButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#1DB954",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  spotifyIconButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  iconPressed: {
    opacity: 0.88,
  },
  darkCard: {
    backgroundColor: "rgba(11, 16, 33, 0.92)",
    borderColor: "#253247",
  },
  darkText: {
    color: "#F8FAFC",
  },
  darkSubtext: {
    color: "#CBD5E1",
  },
  darkMuted: {
    color: "#94A3B8",
  },
  darkButton: {
    backgroundColor: "#1E293B",
  },
});