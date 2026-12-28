import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Link } from "expo-router";
import { supabase } from "../../src/lib/supabase";
import { Mail } from "lucide-react-native";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(
      email.trim()
    );
    if (err) setError(err.message);
    else setSent(true);
    setLoading(false);
  };

  return (
    <View className="flex-1 justify-center bg-surface-light dark:bg-surface-dark px-6">
      <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
        Reset Password
      </Text>
      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Enter your email to receive a password reset link.
      </Text>

      {error && (
        <View className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-xl p-3 mb-4">
          <Text className="text-brand-danger text-sm">{error}</Text>
        </View>
      )}

      {sent ? (
        <View className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-6">
          <Text className="text-brand-primary font-medium">
            Reset link sent! Check your inbox.
          </Text>
        </View>
      ) : (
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
          <TouchableOpacity
            onPress={handleReset}
            disabled={loading}
            className="bg-brand-primary py-3.5 rounded-xl items-center"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Send Reset Link
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      <Link
        href="/(auth)/login"
        className="text-brand-primary dark:text-brand-primary-dark font-semibold text-sm text-center mt-8"
      >
        Back to Sign In
      </Link>
    </View>
  );
}
