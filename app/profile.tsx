import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import PageBackground from "../components/page-background";

export default function ProfileScreen() {
  const [showMoreSkills, setShowMoreSkills] = useState(false);

  return (
    <PageBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.profileFrame}>
            <Image source={require("../assets/images/me.png")} style={styles.profileImage} />
          </View>

          <View style={styles.heroTextWrap}>
            <Text style={styles.heading}>Mathias Vandeputte</Text>
            <Text style={styles.role}>Student Software Engineering</Text>

            <View style={styles.badgesRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>React Native</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>TypeScript</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Mobile UX</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.blockTitle}>About me</Text>
          <Text style={styles.text}>
            I focus on mobile applications, API integration, and clear UX. My goal is to build
            software that is technically strong and intuitive.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.blockTitle}>Core skills</Text>
          <View style={styles.skillsWrap}>
            <View style={styles.skillChip}>
              <Text style={styles.skillChipText}>React Native</Text>
            </View>
            <View style={styles.skillChip}>
              <Text style={styles.skillChipText}>TypeScript</Text>
            </View>
            <View style={styles.skillChip}>
              <Text style={styles.skillChipText}>REST APIs</Text>
            </View>
            <View style={styles.skillChip}>
              <Text style={styles.skillChipText}>Git</Text>
            </View>
            <View style={styles.skillChip}>
              <Text style={styles.skillChipText}>SQL</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.toggleButton, pressed ? styles.toggleButtonPressed : null]}
            onPress={() => setShowMoreSkills((prev) => !prev)}
          >
            <Text style={styles.toggleButtonText}>{showMoreSkills ? "Show less" : "Show more skills"}</Text>
          </Pressable>

          {showMoreSkills ? (
            <View style={styles.extraBox}>
              <Text style={styles.extraText}>- UX thinking and mobile UI design</Text>
              <Text style={styles.extraText}>- Data modeling and database basics</Text>
              <Text style={styles.extraText}>- Agile teamwork and iterative delivery</Text>
            </View>
          ) : null}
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
  heroCard: {
    backgroundColor: "#0B1021",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 6,
  },
  profileFrame: {
    width: 86,
    height: 86,
    borderRadius: 43,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(248, 250, 252, 0.45)",
  },
  profileImage: {
    width: 86,
    height: 86,
    resizeMode: "cover",
  },
  heroTextWrap: {
    flex: 1,
    gap: 3,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  role: {
    fontSize: 14,
    color: "#CBD5E1",
    fontWeight: "600",
  },
  badgesRow: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  badge: {
    backgroundColor: "rgba(148, 163, 184, 0.24)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeText: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "700",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    gap: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  blockTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: "#334155",
  },
  skillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#DDE5F5",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skillChipText: {
    color: "#1E293B",
    fontSize: 13,
    fontWeight: "700",
  },
  toggleButton: {
    marginTop: 4,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center",
  },
  toggleButtonPressed: {
    opacity: 0.9,
  },
  toggleButtonText: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
  },
  extraBox: {
    marginTop: 2,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  extraText: {
    fontSize: 14,
    color: "#1F2937",
    lineHeight: 20,
  },
});
