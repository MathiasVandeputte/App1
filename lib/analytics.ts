export type AnalyticsEventName = "listen_started" | "song_found" | "form_submitted";

type AnalyticsPayload = Record<string, string | number | boolean | null | undefined>;

const ANALYTICS_ENDPOINT = (process.env.EXPO_PUBLIC_ANALYTICS_ENDPOINT ?? "").trim();

export function trackEvent(event: AnalyticsEventName, payload: AnalyticsPayload = {}) {
  const data = {
    event,
    payload,
    timestamp: new Date().toISOString(),
  };

  console.log("[analytics]", JSON.stringify(data));

  if (!ANALYTICS_ENDPOINT) {
    return;
  }

  void fetch(ANALYTICS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).catch(() => {
    // Analytics must never block app functionality.
  });
}
