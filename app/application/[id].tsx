import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { DetailSkeleton } from "../../src/components/Skeleton";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, Trash2 } from "lucide-react-native";
import { apiFetch } from "../../src/lib/api";
import { useToast } from "../../src/context/ToastContext";
import { Application } from "../../src/types/applications";

interface ApplicationDetail extends Application {
  screeningAnswers?: Record<string, unknown>;
  auditTrail?: { status: string; note?: string; created_at: string }[];
}

export default function ApplicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: app, isLoading } = useQuery({
    queryKey: ["applications", id],
    queryFn: () => apiFetch<ApplicationDetail>(`/api/applications/${id}`),
    enabled: Boolean(id),
  });

  const withdrawMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ success: boolean }>(`/api/applications/${id}/withdraw`, {
        method: "POST",
        body: JSON.stringify({ reason: "Withdrawn by seeker" }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      showToast("Application withdrawn", "info");
      router.back();
    },
    onError: (err) => {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not withdraw application."
      );
    },
  });

  const confirmWithdraw = () => {
    Alert.alert(
      "Withdraw Application?",
      "Are you sure you want to withdraw this application?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Withdraw",
          style: "destructive",
          onPress: () => withdrawMutation.mutate(),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-surface-light dark:bg-surface-dark">
        <Stack.Screen options={{ headerShown: true, title: "Application" }} />
        <DetailSkeleton />
      </View>
    );
  }

  if (!app) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
        <Stack.Screen options={{ headerShown: true, title: "Application" }} />
        <Text className="text-slate-500">Application not found.</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <Stack.Screen
        options={{ headerShown: true, title: app.job?.title ?? "Application" }}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
          <Text className="text-xs font-medium text-slate-500">
            {app.employer?.name ?? app.job?.employer?.name ?? "Employer"}
          </Text>
          <Text className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            {app.job?.title}
          </Text>
          <View className="self-start bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full mt-2">
            <Text className="text-xs font-bold text-brand-primary">
              {app.status}
            </Text>
          </View>
        </View>

        {app.interview_details && (
          <View className="bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-4 mb-4">
            <Text className="text-sm font-bold text-brand-secondary mb-2">
              Interview Details
            </Text>
            {app.interview_details.date && (
              <View className="flex-row items-center mb-1">
                <Calendar size={14} color="#4f46e5" />
                <Text className="text-xs text-slate-700 dark:text-slate-200 ml-2">
                  {app.interview_details.date}
                </Text>
              </View>
            )}
            {app.interview_details.location && (
              <View className="flex-row items-center mb-1">
                <MapPin size={14} color="#4f46e5" />
                <Text className="text-xs text-slate-700 dark:text-slate-200 ml-2">
                  {app.interview_details.location}
                </Text>
              </View>
            )}
            {app.interview_details.notes && (
              <Text className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {app.interview_details.notes}
              </Text>
            )}
          </View>
        )}

        {app.auditTrail && app.auditTrail.length > 0 && (
          <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
            <Text className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Timeline History
            </Text>
            {app.auditTrail.map((entry, idx) => (
              <View
                key={`${entry.status}-${idx}`}
                className="border-l-2 border-brand-primary pl-3 pb-3"
              >
                <Text className="text-xs font-bold text-slate-900 dark:text-white">
                  {entry.status}
                </Text>
                {entry.note && (
                  <Text className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {entry.note}
                  </Text>
                )}
                <Text className="text-[10px] text-slate-400 mt-0.5">
                  {new Date(entry.created_at).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        )}

        {app.status !== "HIRED" && app.status !== "REJECTED" && (
          <TouchableOpacity
            onPress={confirmWithdraw}
            disabled={withdrawMutation.isPending}
            className="flex-row items-center justify-center bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 py-3.5 rounded-xl"
          >
            <Trash2 size={16} color="#e11d48" />
            <Text className="text-brand-danger font-semibold ml-2">
              Withdraw Application
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}
