import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "sonicscan.song_history.v1";
const MAX_ITEMS = 50;

export type SongHistoryItem = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  recognizedAt: string;
};

function toSongKey(title: string, artist: string) {
  return `${title.trim().toLowerCase()}::${artist.trim().toLowerCase()}`;
}

export async function getSongHistory(): Promise<SongHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as SongHistoryItem[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed;
  } catch {
    return [];
  }
}

export async function addSongToHistory(song: {
  title: string;
  artist: string;
  album?: string;
}): Promise<void> {
  const existing = await getSongHistory();
  const now = new Date().toISOString();
  const nextKey = toSongKey(song.title, song.artist);

  const duplicate = existing.find(
    (item) => toSongKey(item.title, item.artist) === nextKey
  );

  const next: SongHistoryItem = {
    id: duplicate?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: song.title,
    artist: song.artist,
    album: song.album || duplicate?.album,
    recognizedAt: now,
  };

  const withoutDuplicate = existing.filter(
    (item) => toSongKey(item.title, item.artist) !== nextKey
  );

  const updated = [next, ...withoutDuplicate].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export async function removeSongFromHistory(id: string): Promise<void> {
  const existing = await getSongHistory();
  const updated = existing.filter((item) => item.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export async function clearSongHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
