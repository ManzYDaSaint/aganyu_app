import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Stack } from "expo-router";
import { CardSkeleton } from "../src/components/Skeleton";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { Crown, CheckCircle2, Smartphone } from "lucide-react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../src/lib/api";

interface SubscriptionStatus {
  isPremium: boolean;
  subscription?: {
    status: string;
    ends_at?: string;
  };
}

export default function PremiumScreen() {
  const queryClient = useQueryClient();
  const [operator, setOperator] = useState<"AIRTEL" | "TNM">("AIRTEL");
  const [phone, setPhone] = useState("+265");

  const { data: subStatus, isLoading } = useQuery({
    queryKey: ["seeker", "subscription"],
    queryFn: () => apiFetch<SubscriptionStatus>("/api/seeker/subscription"),
  });

  const payMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ checkoutUrl: string; reference: string }>(
        "/api/seeker/subscription",
        {
          method: "POST",
          body: JSON.stringify({
            mobileMoneyNumber: phone.trim(),
            operator,
            returnUrl: Linking.createURL("/premium"),
          }),
        }
      ),
    onSuccess: async (data) => {
      await WebBrowser.openBrowserAsync(data.checkoutUrl);
      const verify = await apiFetch<{ verified: boolean; status: string }>(
        `/api/seeker/subscription/verify?tx_ref=${encodeURIComponent(
          data.reference
        )}`
      );
      if (verify.verified) {
        queryClient.invalidateQueries({ queryKey: ["seeker", "subscription"] });
        Alert.alert("Welcome to Premium!", "Your MWK 1,000/mo plan is active.");
      }
    },
    onError: (err) => {
      Alert.alert(
        "Payment Error",
        err instanceof Error ? err.message : "Could not initiate payment."
      );
    },
  });

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <Stack.Screen options={{ headerShown: true, title: "Aganyu Premium" }} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View className="bg-brand-primary rounded-2xl p-6 mb-4">
          <View className="flex-row items-center mb-2">
            <Crown size={24} color="#ffffff" />
            <Text className="text-white text-xl font-bold ml-2">
              Aganyu Premium
            </Text>
          </View>
          <Text className="text-emerald-100 text-sm mb-4">
            MWK 1,000 / month — Cancel anytime
          </Text>
          {[
            "Instant WhatsApp job & interview alerts",
            "Priority applicant badge on applications",
            "Unlimited AI semantic match notifications",
          ].map((benefit) => (
            <View key={benefit} className="flex-row items-center mb-2">
              <CheckCircle2 size={16} color="#ffffff" />
              <Text className="text-white text-xs ml-2">{benefit}</Text>
            </View>
          ))}
        </View>

        {isLoading ? (
          <CardSkeleton />
        ) : subStatus?.isPremium ? (
          <View className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
            <Text className="text-brand-primary font-bold text-base">
              Premium Active
            </Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Your subscription is active. Enjoy instant WhatsApp alerts!
            </Text>
          </View>
        ) : (
          <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4">
            <Text className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Pay with Mobile Money (PayChangu)
            </Text>

            <View className="flex-row gap-3 mb-4">
              {(["AIRTEL", "TNM"] as const).map((op) => {
                const active = operator === op;
                return (
                  <TouchableOpacity
                    key={op}
                    onPress={() => setOperator(op)}
                    className={`flex-1 py-3 rounded-xl border items-center ${
                      active
                        ? "bg-emerald-50 dark:bg-emerald-950 border-brand-primary"
                        : "border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? "text-brand-primary"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {op === "AIRTEL" ? "Airtel Money" : "TNM Mpamba"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 mb-4">
              <Smartphone size={18} color="#64748b" />
              <TextInput
                className="flex-1 ml-3 text-slate-900 dark:text-white"
                placeholder="+265991234567"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <TouchableOpacity
              onPress={() => payMutation.mutate()}
              disabled={payMutation.isPending}
              className="bg-brand-primary py-3.5 rounded-xl items-center"
            >
              {payMutation.isPending ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-white font-semibold text-base">
                  Pay MWK 1,000
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
