import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "../../src/lib/supabase";
import { apiFetch } from "../../src/lib/api";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react-native";

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRegister = async () => {
    setError(null);
    setLoading(true);
    const trimmedEmail = email.trim();
    const { data: signUpData, error: err } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo: `${process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://aganyu.com"}/auth/callback`,
        data: {
          full_name: fullName.trim(),
          role: "JOB_SEEKER",
        },
      },
    });
    if (err) {
      setError(err.message);
    } else {
      if (signUpData.session) {
        await apiFetch("/api/register", {
          method: "POST",
          body: JSON.stringify({
            email: trimmedEmail,
            password,
            role: "JOB_SEEKER",
            userId: signUpData.user?.id,
          }),
        }).catch(() => {});
      }
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark px-6">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white text-center">
          Check your email
        </Text>
        <Text className="text-sm text-slate-600 dark:text-slate-300 mt-2 text-center leading-6">
          We&apos;ve sent a verification link to {email}. Confirm your email to
          sign in.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace("/(auth)/login")}
          className="mt-6 bg-brand-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        className="px-6 py-10"
      >
        <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Create Seeker Account
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Start your career journey in Malawi & beyond
        </Text>

        {error && (
          <View className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-xl p-3 mb-4">
            <Text className="text-brand-danger text-sm">{error}</Text>
          </View>
        )}

        <View className="gap-4">
          <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3">
            <User size={18} color="#64748b" />
            <TextInput
              className="flex-1 ml-3 text-slate-900 dark:text-white"
              placeholder="Full Name"
              placeholderTextColor="#94a3b8"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>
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
              placeholder="Password (min 6 characters)"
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
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            className="bg-brand-primary py-3.5 rounded-xl items-center mt-2"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Create Account
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-center mt-8">
          <Text className="text-slate-500 dark:text-slate-400 text-sm">
            Already have an account?{" "}
          </Text>
          <Link
            href="/(auth)/login"
            className="text-brand-primary dark:text-brand-primary-dark font-semibold text-sm"
          >
            Sign In
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
