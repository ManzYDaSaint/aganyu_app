import { Link } from "expo-router";
import { Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../src/lib/supabase";
import { apiFetch } from "../../src/lib/api";
import type { SeekerMe } from "../../src/context/AuthContext";

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [mfaStep, setMfaStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordAndSendOtp = async () => {
    setError(null);
    setLoading(true);
    const { data: pwData, error: pwErr } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (pwErr) {
      setError(pwErr.message);
      setLoading(false);
      return;
    }

    // Verify user is a Job Seeker before proceeding
    try {
      const me = await apiFetch<SeekerMe>("/api/me");
      if ((me.role ?? "").toUpperCase() !== "JOB_SEEKER") {
        await supabase.auth.signOut();
        setError(
          "This mobile app is exclusively for Job Seekers. Please use the Aganyu Web Dashboard for Employer or Admin accounts."
        );
        setLoading(false);
        return;
      }
    } catch {
      const userId = pwData.user?.id;
      const { data: seekerRow } = userId
        ? await supabase
            .from("job_seekers")
            .select("id")
            .eq("id", userId)
            .maybeSingle()
        : { data: null };

      if (!seekerRow) {
        await supabase.auth.signOut();
        setError("Could not verify your account role. Please try again.");
        setLoading(false);
        return;
      }
    }

    // Send Email OTP as MFA confirmation
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email: email.trim(),
    });
    if (otpErr) {
      setError(otpErr.message);
    } else {
      setMfaStep(true);
    }
    setLoading(false);
  };

  const handleVerifyEmailOtp = async () => {
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otp.trim(),
      type: "email",
    });
    if (err) setError(err.message);
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
          className="px-6 py-10"
        >
          <View className="items-center mb-8">
            <View className="p-2.5 mb-3">
              <Image
                source={
                  colorScheme === "dark"
                    ? require("../../assets/images/logo.png")
                    : require("../../assets/images/logob.png")
                }
                className="h-14 w-14"
                resizeMode="contain"
              />
            </View>
            <Text className="text-2xl font-bold text-slate-900 dark:text-white">
              Welcome to Aganyu
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 mt-1 text-center">
              {mfaStep
                ? `Enter the 6-digit OTP sent to ${email}`
                : "Sign in with your email to discover verified jobs"}
            </Text>
          </View>

          {error && (
            <View className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-xl p-3 mb-4">
              <Text className="text-brand-danger text-sm">{error}</Text>
            </View>
          )}

          {!mfaStep ? (
            <View className="gap-4">
              <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3">
                <Mail size={18} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 dark:text-white"
                  placeholder="Email address"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
              <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3">
                <Lock size={18} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 dark:text-white"
                  placeholder="Password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                >
                  {showPassword ? (
                    <EyeOff size={18} color="#64748b" />
                  ) : (
                    <Eye size={18} color="#64748b" />
                  )}
                </TouchableOpacity>
              </View>
              <Link href="/(auth)/forgot-password" asChild>
                <TouchableOpacity className="self-end">
                  <Text className="text-md text-brand-primary dark:text-brand-primary-dark font-semibold">
                    Forgot password?
                  </Text>
                </TouchableOpacity>
              </Link>
              <TouchableOpacity
                onPress={handlePasswordAndSendOtp}
                disabled={loading}
                className="bg-brand-primary py-3.5 rounded-xl items-center mt-2"
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-white font-semibold text-base">
                    Continue
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View className="gap-4">
              <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3">
                <KeyRound size={18} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 dark:text-white"
                  placeholder="6-digit Email OTP"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                />
              </View>
              <TouchableOpacity
                onPress={handleVerifyEmailOtp}
                disabled={loading}
                className="bg-brand-primary py-3.5 rounded-xl items-center mt-2"
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-white font-semibold text-base">
                    Verify & Sign In
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setMfaStep(false)}
                className="items-center py-2"
              >
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  Use a different email
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View className="flex-row justify-center mt-8">
            <Text className="text-slate-500 dark:text-slate-400 text-md">
              Don&apos;t have an account?{" "}
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text className="text-brand-primary dark:text-brand-primary-dark font-semibold text-md">
                  Create Account
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
