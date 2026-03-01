import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import PageBackground from "../components/page-background";
import { trackEvent } from "../lib/analytics";

type FieldErrors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  question?: string;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

const CONTACT_FORM_ENDPOINT = (process.env.EXPO_PUBLIC_CONTACT_FORM_ENDPOINT ?? "").trim();

export default function ContactScreen() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>("idle");

  const validate = () => {
    const nextErrors: FieldErrors = {};

    if (!firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }

    if (!lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }

    const cleanedEmail = email.trim();
    if (!cleanedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!cleanedEmail.includes("@")) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!question.trim()) {
      nextErrors.question = "Question is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async () => {
    if (!validate()) {
      setSubmitState("error");
      return;
    }

    if (!CONTACT_FORM_ENDPOINT) {
      Alert.alert(
        "Endpoint missing",
        "Set EXPO_PUBLIC_CONTACT_FORM_ENDPOINT in your .env and restart Expo with --clear."
      );
      setSubmitState("error");
      return;
    }

    setSubmitState("submitting");

    try {
      const response = await fetch(CONTACT_FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          question: question.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("submit failed");
      }

      setSubmitState("success");
      setFirstName("");
      setLastName("");
      setEmail("");
      setQuestion("");
      setErrors({});
    } catch {
      setSubmitState("error");
      Alert.alert("Submit failed", "Could not send your details. Please try again.");
    }
  };

  return (
    <PageBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heading}>Contact</Text>
          <Text style={styles.subtitle}>Fill in your details and submit the form.</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal details</Text>

          {submitState === "success" ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>Your form was submitted successfully.</Text>
            </View>
          ) : null}

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.label}>First name</Text>
              <TextInput
                value={firstName}
                onChangeText={(value) => {
                  setFirstName(value);
                  if (errors.firstName) {
                    setErrors((prev) => ({ ...prev, firstName: undefined }));
                  }
                  if (submitState !== "idle") {
                    setSubmitState("idle");
                  }
                }}
                placeholder="First name"
                placeholderTextColor="#94A3B8"
                style={[styles.input, errors.firstName ? styles.inputError : null]}
              />
              {errors.firstName ? <Text style={styles.errorText}>{errors.firstName}</Text> : null}
            </View>

            <View style={styles.halfField}>
              <Text style={styles.label}>Last name</Text>
              <TextInput
                value={lastName}
                onChangeText={(value) => {
                  setLastName(value);
                  if (errors.lastName) {
                    setErrors((prev) => ({ ...prev, lastName: undefined }));
                  }
                  if (submitState !== "idle") {
                    setSubmitState("idle");
                  }
                }}
                placeholder="Last name"
                placeholderTextColor="#94A3B8"
                style={[styles.input, errors.lastName ? styles.inputError : null]}
              />
              {errors.lastName ? <Text style={styles.errorText}>{errors.lastName}</Text> : null}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
                if (submitState !== "idle") {
                  setSubmitState("idle");
                }
              }}
              placeholder="name@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={[styles.input, errors.email ? styles.inputError : null]}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Vraag</Text>
            <TextInput
              value={question}
              onChangeText={(value) => {
                setQuestion(value);
                if (errors.question) {
                  setErrors((prev) => ({ ...prev, question: undefined }));
                }
                if (submitState !== "idle") {
                  setSubmitState("idle");
                }
              }}
              placeholder="Type your question here"
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.questionInput, errors.question ? styles.inputError : null]}
            />
            {errors.question ? <Text style={styles.errorText}>{errors.question}</Text> : null}
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed ? styles.submitButtonPressed : null,
              submitState === "submitting" ? styles.submitButtonDisabled : null,
            ]}
            onPress={() => {
              void onSubmit();
            }}
            disabled={submitState === "submitting"}
          >
            {submitState === "submitting" ? (
              <View style={styles.submitLoadingRow}>
                <ActivityIndicator size="small" color="#F8FAFC" />
                <Text style={styles.submitButtonText}>Submitting...</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </Pressable>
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
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 6,
  },
  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#CBD5E1",
  },
  formCard: {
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  successBox: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  successText: {
    color: "#065F46",
    fontSize: 14,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  halfField: {
    flex: 1,
    gap: 6,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#0F172A",
  },
  questionInput: {
    minHeight: 110,
    paddingTop: 10,
  },
  inputError: {
    borderColor: "#DC2626",
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    fontSize: 12,
    color: "#B91C1C",
    fontWeight: "600",
  },
  submitButton: {
    marginTop: 6,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submitButtonDisabled: {
    opacity: 0.8,
  },
  submitLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  submitButtonText: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "700",
  },
});


