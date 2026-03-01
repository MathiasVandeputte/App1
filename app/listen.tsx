import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Audio } from "expo-av";

import PageBackground from "../components/page-background";
import { trackEvent } from "../lib/analytics";
import { addSongToHistory } from "../lib/songHistory";

const API_URL = "https://api.audd.io/";
const LISTEN_MS = 8000;
const LISTEN_SECONDS = LISTEN_MS / 1000;

type SongResult = {
  title: string;
  artist: string;
  album?: string;
};

type ListenStatus =
  | "idle"
  | "checking_permission"
  | "listening"
  | "recognizing"
  | "success"
  | "no_match"
  | "mic_denied"
  | "token_missing"
  | "error";

const STATUS_UI: Record<
  ListenStatus,
  {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    color: string;
    bg: string;
  }
> = {
  idle: { icon: "radio-tower", color: "#93C5FD", bg: "rgba(147, 197, 253, 0.18)" },
  checking_permission: {
    icon: "shield-check-outline",
    color: "#FCD34D",
    bg: "rgba(252, 211, 77, 0.18)",
  },
  listening: { icon: "microphone", color: "#FCA5A5", bg: "rgba(252, 165, 165, 0.18)" },
  recognizing: { icon: "waveform", color: "#67E8F9", bg: "rgba(103, 232, 249, 0.18)" },
  success: { icon: "check-decagram", color: "#86EFAC", bg: "rgba(134, 239, 172, 0.18)" },
  no_match: { icon: "help-circle-outline", color: "#FDBA74", bg: "rgba(253, 186, 116, 0.18)" },
  mic_denied: { icon: "microphone-off", color: "#FCA5A5", bg: "rgba(252, 165, 165, 0.18)" },
  token_missing: { icon: "key-alert", color: "#FCA5A5", bg: "rgba(252, 165, 165, 0.18)" },
  error: { icon: "alert-octagon", color: "#FCA5A5", bg: "rgba(252, 165, 165, 0.18)" },
};

export default function ListenScreen() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SongResult | null>(null);
  const [message, setMessage] = useState("Ready to listen");
  const [status, setStatus] = useState<ListenStatus>("idle");
  const [listenProgress, setListenProgress] = useState(0);

  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listenTickerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const listenStartAtRef = useRef(0);

  const auddToken = (process.env.EXPO_PUBLIC_AUDD_API_TOKEN ?? "").trim();
  const hasToken = auddToken.length > 0;

  const buttonPressScale = useRef(new Animated.Value(1)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const listenCardAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(listenCardAnim, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [listenCardAnim]);

  useEffect(() => {
    if (recording) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.045,
            duration: 650,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 650,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return () => {
        loop.stop();
        pulseScale.setValue(1);
      };
    }

    pulseScale.setValue(1);
    return undefined;
  }, [recording, pulseScale]);

  useEffect(() => {
    if (result) {
      resultAnim.setValue(0);
      Animated.timing(resultAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [result, resultAnim]);

  useEffect(() => {
    return () => {
      if (stopTimerRef.current) {
        clearTimeout(stopTimerRef.current);
      }
      if (listenTickerRef.current) {
        clearInterval(listenTickerRef.current);
      }
    };
  }, []);

  const clearStopTimer = () => {
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  };

  const clearListenTicker = () => {
    if (listenTickerRef.current) {
      clearInterval(listenTickerRef.current);
      listenTickerRef.current = null;
    }
  };

  const isNetworkError = (error: unknown) => {
    const msg = error instanceof Error ? error.message.toLowerCase() : "";
    return msg.includes("network request failed") || msg.includes("fetch failed") || msg.includes("networkerror");
  };

  const openInSpotify = async () => {
    if (!result) return;

    const query = encodeURIComponent(`${result.title} ${result.artist}`);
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

  const stopRecordingAndIdentify = async (activeRecording?: Audio.Recording) => {
    const recordingToStop = activeRecording ?? recording;
    if (!recordingToStop) return;

    try {
      setIsLoading(true);
      setMessage("Stopping recording...");
      setStatus("recognizing");

      clearStopTimer();
      clearListenTicker();
      setListenProgress(0);

      await recordingToStop.stopAndUnloadAsync();
      const uri = recordingToStop.getURI();
      setRecording(null);

      if (!uri) throw new Error("No audio file found");

      if (!hasToken) {
        Alert.alert(
          "API token missing",
          "EXPO_PUBLIC_AUDD_API_TOKEN is missing. Restart Expo with --clear --tunnel."
        );
        setMessage("Token missing");
        setStatus("token_missing");
        return;
      }

      setMessage("Recognizing music...");
      setStatus("recognizing");

      const form = new FormData();
      form.append("api_token", auddToken);
      form.append(
        "file",
        {
          uri,
          name: "sample.m4a",
          type: "audio/m4a",
        } as unknown as Blob
      );

      const response = await fetch(API_URL, {
        method: "POST",
        body: form,
      });
      const data = await response.json();

      if (data?.result?.title && data?.result?.artist) {
        const foundSong = {
          title: data.result.title,
          artist: data.result.artist,
          album: data.result.album,
        };

        setResult(foundSong);
        await addSongToHistory(foundSong);
        setMessage("Song found");
        setStatus("success");
      } else {
        setResult(null);
        setMessage("No match found. Try again with clearer audio.");
        setStatus("no_match");
      }
    } catch (error) {
      if (isNetworkError(error)) {
        setMessage("No internet connection. Check your network and try again.");
        Alert.alert("No internet", "Please check your connection and try again.");
      } else {
        setMessage("Recognition failed");
      }
      setStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      setResult(null);
      setMessage("Checking microphone permission...");
      setStatus("checking_permission");

      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        setMessage("Microphone permission denied");
        setStatus("mic_denied");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const newRecording = new Audio.Recording();
      await newRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await newRecording.startAsync();

      setRecording(newRecording);
      setMessage("Listening...");
      setStatus("listening");
      setListenProgress(0);
      listenStartAtRef.current = Date.now();

      clearStopTimer();
      clearListenTicker();

      listenTickerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - listenStartAtRef.current) / 1000);
        const clamped = Math.min(LISTEN_SECONDS, elapsed);
        setListenProgress(clamped);
      }, 200);

      stopTimerRef.current = setTimeout(() => {
        void stopRecordingAndIdentify(newRecording);
      }, LISTEN_MS);
    } catch {
      clearListenTicker();
      setListenProgress(0);
      setMessage("Could not start recording");
      setStatus("error");
    }
  };

  const onPressCircle = () => {
    if (isLoading) return;
    if (recording) {
      void stopRecordingAndIdentify();
      return;
    }
    void startRecording();
  };

  const animatePressIn = () => {
    Animated.spring(buttonPressScale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 24,
      bounciness: 0,
    }).start();
  };

  const animatePressOut = () => {
    Animated.spring(buttonPressScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 6,
    }).start();
  };

  const helperLabel = recording ? "Listening..." : "Tap to listen";

  const currentStatusUi = STATUS_UI[status];
  const progressPercent = Math.max(0, Math.min(100, (listenProgress / LISTEN_SECONDS) * 100));
  const canOpenSpotify = Boolean(result?.title?.trim() && result?.artist?.trim());

  return (
    <PageBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topCard}>
          <Text style={styles.topHeading}>Listen</Text>
          <View style={[styles.statusPill, { backgroundColor: currentStatusUi.bg }]}>
            <MaterialCommunityIcons name={currentStatusUi.icon} size={16} color={currentStatusUi.color} />
            <Text style={[styles.statusText, { color: currentStatusUi.color }]}>{message}</Text>
          </View>
        </View>

        <Animated.View
          style={[
            styles.listenCard,
            {
              opacity: listenCardAnim,
              transform: [
                {
                  translateY: listenCardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.buttonShell,
              recording ? styles.buttonShellActive : null,
              { transform: [{ scale: pulseScale }] },
            ]}
          >
            <Pressable
              onPress={onPressCircle}
              onPressIn={animatePressIn}
              onPressOut={animatePressOut}
              disabled={isLoading}
            >
              <Animated.View
                style={[
                  styles.circleButton,
                  recording ? styles.circleButtonActive : null,
                  { transform: [{ scale: buttonPressScale }] },
                ]}
              >
                <View style={styles.innerRing}>
                  <MaterialCommunityIcons
                    name="headphones"
                    size={68}
                    color="#F9FAFB"
                    style={styles.headphonesIcon}
                  />
                </View>
              </Animated.View>
            </Pressable>
          </Animated.View>

          <Text style={styles.helperText}>{helperLabel}</Text>

          {recording ? (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {listenProgress}/{LISTEN_SECONDS}s
              </Text>
            </View>
          ) : null}

          {isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color="#0B1021" />
              <Text style={styles.loadingText}>Analyzing audio...</Text>
            </View>
          ) : null}

          {result ? (
            <Animated.View
              style={[
                styles.resultSection,
                {
                  opacity: resultAnim,
                  transform: [
                    {
                      translateY: resultAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.resultLabel}>Title</Text>
              <Text style={styles.resultValue}>{result.title}</Text>

              <Text style={styles.resultLabel}>Artist</Text>
              <Text style={styles.resultValue}>{result.artist}</Text>

              {result.album ? (
                <>
                  <Text style={styles.resultLabel}>Album</Text>
                  <Text style={styles.resultValue}>{result.album}</Text>
                </>
              ) : null}

              <Pressable
                style={[styles.spotifyButton, !canOpenSpotify ? styles.spotifyButtonDisabled : null]}
                onPress={openInSpotify}
                disabled={!canOpenSpotify}
              >
                <Text style={[styles.spotifyButtonText, !canOpenSpotify ? styles.spotifyButtonTextDisabled : null]}>
                  Open in Spotify
                </Text>
              </Pressable>
            </Animated.View>
          ) : null}
        </Animated.View>
      </ScrollView>
    </PageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 12,
  },
  topCard: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: "#0B1021",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 6,
  },
  topHeading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  statusPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "700",
  },
  listenCard: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    marginTop: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  buttonShell: {
    marginTop: 2,
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 9,
  },
  buttonShellActive: {
    backgroundColor: "#FECACA",
  },
  circleButton: {
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: "#0B1021",
    alignItems: "center",
    justifyContent: "center",
  },
  circleButtonActive: {
    backgroundColor: "#991B1B",
  },
  innerRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  headphonesIcon: {
    textShadowColor: "rgba(0, 0, 0, 0.35)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  helperText: {
    marginTop: 2,
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
    textAlign: "center",
  },
  progressWrap: {
    width: "100%",
    maxWidth: 280,
    alignItems: "center",
    gap: 6,
    marginTop: -2,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#0EA5E9",
  },
  progressText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "700",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  loadingText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
  resultSection: {
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 10,
    paddingTop: 16,
    gap: 8,
  },
  resultLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  resultValue: {
    color: "#0F172A",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  spotifyButton: {
    marginTop: 24,
    backgroundColor: "#1DB954",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    width: "100%",
  },
  spotifyButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  spotifyButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  spotifyButtonTextDisabled: {
    color: "#E2E8F0",
  },
});



