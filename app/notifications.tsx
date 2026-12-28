import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { ListSkeleton } from "../src/components/Skeleton";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react-native";
import {
  useMarkNotificationsRead,
  useNotifications,
} from "../src/hooks/useApplications";
import { useToast } from "../src/context/ToastContext";

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    data: notifications = [],
    isLoading,
    refetch,
    isRefetching,
  } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const { showToast } = useToast();

  const hasUnread = notifications.some((n) => !n.read);

  const handleNotificationPress = (item: any) => {
    if (!item.read) markRead.mutate({ ids: [item.id] });
    const rawLink: string | undefined =
      item.link ?? item.action_url ?? item.metadata?.link ?? item.metadata?.url;
    const jobId = item.job_id ?? item.metadata?.job_id ?? item.metadata?.jobId;
    const appId =
      item.application_id ??
      item.metadata?.application_id ??
      item.metadata?.applicationId;
    const oppSlug =
      item.opportunity_slug ??
      item.metadata?.slug ??
      item.metadata?.opportunity_slug;

    if (jobId) {
      router.push({ pathname: "/job/[id]", params: { id: String(jobId) } });
    } else if (appId) {
      router.push({
        pathname: "/application/[id]",
        params: { id: String(appId) },
      });
    } else if (oppSlug) {
      router.push({
        pathname: "/opportunity/[slug]",
        params: { slug: String(oppSlug) },
      });
    } else if (rawLink) {
      if (rawLink.includes("/jobs/")) {
        const id = rawLink.split("/jobs/")[1]?.split(/[?#]/)[0];
        if (id) router.push({ pathname: "/job/[id]", params: { id } });
      } else if (rawLink.includes("/applications/")) {
        const id = rawLink.split("/applications/")[1]?.split(/[?#]/)[0];
        if (id) router.push({ pathname: "/application/[id]", params: { id } });
      } else if (rawLink.includes("/opportunities/")) {
        const slug = rawLink.split("/opportunities/")[1]?.split(/[?#]/)[0];
        if (slug)
          router.push({ pathname: "/opportunity/[slug]", params: { slug } });
      } else if (rawLink.includes("/premium")) {
        router.push("/premium");
      } else if (rawLink.includes("/profile")) {
        router.push("/(tabs)/profile");
      }
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Clean Custom Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-surface-border dark:border-surface-border-dark">
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark p-2 rounded-full mr-3"
          hitSlop={8}
        >
          <ArrowLeft size={18} color="#64748b" />
        </TouchableOpacity>
        <Text
          className="flex-1 text-base font-bold text-slate-900 dark:text-white"
          numberOfLines={1}
        >
          Notifications
        </Text>
        {hasUnread && (
          <TouchableOpacity
            onPress={() => {
              markRead.mutate({ all: true });
              showToast("All notifications marked as read", "info");
            }}
            className="flex-row items-center"
            hitSlop={8}
          >
            <CheckCheck size={18} color="#059669" />
            <Text className="text-xs font-semibold text-brand-primary ml-1">
              Mark all
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor="#059669"
          />
        }
        ListEmptyComponent={
          isLoading ? (
            <ListSkeleton />
          ) : (
            <View className="items-center mt-16">
              <Bell size={36} color="#94a3b8" />
              <Text className="text-sm text-slate-500 mt-3">
                You&apos;re all caught up!
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const t = `${item.type ?? ""} ${item.title ?? ""}`.toLowerCase();
          const badge = t.includes("payment") || t.includes("premium")
            ? { label: "Payment", cls: "bg-amber-100 text-amber-800" }
            : t.includes("shortlist") || t.includes("interview") || t.includes("application")
            ? { label: "Application", cls: "bg-emerald-100 text-emerald-800" }
            : t.includes("match")
            ? { label: "New Match", cls: "bg-blue-100 text-blue-800" }
            : t.includes("view")
            ? { label: "Profile View", cls: "bg-purple-100 text-purple-800" }
            : null;

          return (
            <TouchableOpacity
              onPress={() => handleNotificationPress(item)}
              className={`border rounded-2xl p-4 mb-3 ${
                item.read
                  ? "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                  : "bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800"
              }`}
            >
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-sm font-bold text-slate-900 dark:text-white flex-1 mr-2">
                  {item.title}
                </Text>
                {badge && (
                  <View className={`px-2 py-0.5 rounded-full mr-2 ${badge.cls.split(" ")[0]}`}>
                    <Text className={`text-[10px] font-semibold ${badge.cls.split(" ")[1]}`}>
                      {badge.label}
                    </Text>
                  </View>
                )}
                {!item.read && (
                  <View className="h-2.5 w-2.5 rounded-full bg-brand-primary" />
                )}
              </View>
              <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5">
                {item.message}
              </Text>
              <Text className="text-[10px] text-slate-400 mt-2">
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}
