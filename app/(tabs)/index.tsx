import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Share,
} from "react-native";
import { CardSkeleton } from "../../src/components/Skeleton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Bell,
  Bookmark,
  MapPin,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react-native";
import { useNotifications } from "../../src/hooks/useApplications";
import { useAuth } from "../../src/context/AuthContext";
import { useSeekerProfile } from "../../src/hooks/useProfile";
import {
  useJobRecommendations,
  useSeekerJobs,
  useToggleSaveJob,
} from "../../src/hooks/useJobs";
import { calculateProfileStrength } from "../../src/utils/profileStrength";
import { JobCard } from "../../src/components/JobCard";

export default function HomeScreen() {
  const router = useRouter();
  const { me } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: profile, refetch: refetchProfile } = useSeekerProfile();
  const { data: notifications = [] } = useNotifications();
  const hasUnread = notifications.some((n) => !n.read);
  const {
    data: recData,
    isLoading: recLoading,
    refetch: refetchRec,
  } = useJobRecommendations(10);
  const {
    data: jobsData,
    isLoading: jobsLoading,
    refetch: refetchJobs,
  } = useSeekerJobs({
    page: 1,
    limit: 15,
    query: searchQuery.trim() || undefined,
  });
  const toggleSave = useToggleSaveJob();

  const { score } = calculateProfileStrength(profile);
  const firstName =
    profile?.full_name?.trim().split(" ")[0] ||
    me?.profile?.full_name?.trim().split(" ")[0] ||
    "Seeker";

  const q = searchQuery.trim().toLowerCase();
  const matchesQuery = (job: any) => {
    if (!q) return true;
    const hay = `${job.title ?? ""} ${job.employer?.name ?? ""} ${
      job.location ?? ""
    }`.toLowerCase();
    return hay.includes(q);
  };

  const apiRecs = recData?.recommendations ?? [];
  const allJobs = jobsData?.jobs ?? [];
  const suggested = (
    apiRecs.length > 0
      ? apiRecs
      : allJobs.map((job) => ({ job, matchScore: job.matchScore }))
  ).filter((item) => Boolean(item?.job?.id) && matchesQuery(item.job));
  const recentJobs = allJobs.slice(0, 5);

  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
    >
      <View className="flex-1 bg-surface-light dark:bg-surface-dark">
        {/* Modern Top Header */}
        <View className="px-5 py-10">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/profile")}
                className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 items-center justify-center"
              >
                <Text className="text-brand-primary font-bold text-lg">
                  {firstName.charAt(0).toUpperCase()}
                </Text>
              </TouchableOpacity>
              <View className="flex-1">
                <Text className="text-[11px] font-semibold uppercase tracking-wider text-brand-primary">
                  {formattedDate}
                </Text>
                <Text className="text-xl text-slate-500 dark:text-slate-400 mt-0.5">
                  {greeting},
                </Text>
                <Text
                  numberOfLines={1}
                  className="text-slate-900 dark:text-white text-xl font-bold"
                >
                  {firstName}
                </Text>
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/profile")}
                className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full"
              >
                <Text className="text-brand-primary text-xs font-bold">
                  {score}% DNA
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push("/notifications")}
                className="h-10 w-10 rounded-full bg-white dark:bg-surface-card-dark border border-slate-200 dark:border-slate-700 items-center justify-center relative"
                hitSlop={8}
              >
                <Bell size={18} color="#64748b" />
                {hasUnread && (
                  <View className="w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white dark:border-surface-card-dark absolute top-1.5 right-1.5" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Pill Search Bar */}
          <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2.5 shadow-sm">
            <Search size={18} color="#64748b" />
            <TextInput
              className="flex-1 ml-2.5 text-sm text-slate-900 dark:text-white"
              placeholder="Search jobs, companies, locations..."
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                hitSlop={8}
                className="p-1 mr-1"
              >
                <X size={16} color="#94a3b8" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/discover")}
              className="pl-2.5 border-l border-slate-200 dark:border-slate-700"
            >
              <SlidersHorizontal size={18} color="#059669" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={() => {
                refetchProfile();
                refetchRec();
                refetchJobs();
              }}
              tintColor="#059669"
            />
          }
        >
          {/* Recommended Jobs (Horizontal Scrollable) */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              Recommended Jobs
            </Text>
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/discover",
                  params: { filter: "Recommended" },
                })
              }
              className="flex-row items-center"
            >
              <Text className="text-xs font-semibold text-brand-primary dark:text-brand-primary-dark mr-1">
                See all
              </Text>
              <ArrowRight size={14} color="#059669" />
            </TouchableOpacity>
          </View>

          {recLoading ? (
            <CardSkeleton />
          ) : suggested.length === 0 ? (
            <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-6">
              <Text className="text-xs text-slate-500 dark:text-slate-400">
                No qualification-matched suggestions yet. Update your Digital DNA
                to get tailored matches.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-6"
              contentContainerStyle={{ gap: 12 }}
            >
              {suggested.map(({ job, matchScore }) => (
                <View key={job.id} className="w-80">
                  <JobCard
                    job={job}
                    matchScore={matchScore}
                    onPress={() =>
                      router.push({
                        pathname: "/job/[id]",
                        params: {
                          id: job.id,
                          jobData: JSON.stringify(job),
                          matchScore: matchScore?.toString() ?? "",
                        },
                      })
                    }
                    onToggleSave={() =>
                      toggleSave.mutate({
                        jobId: job.id,
                        isSaved: Boolean(job.is_saved),
                      })
                    }
                  />
                </View>
              ))}
            </ScrollView>
          )}

          {/* Recent Jobs */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              Recent Jobs
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/discover")}
              className="flex-row items-center"
            >
              <Text className="text-xs font-semibold text-brand-primary dark:text-brand-primary-dark mr-1">
                Browse all
              </Text>
              <ArrowRight size={14} color="#059669" />
            </TouchableOpacity>
          </View>

          {jobsLoading ? (
            <View>
              <CardSkeleton />
              <CardSkeleton />
            </View>
          ) : recentJobs.length === 0 ? (
            <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-6 items-center">
              <Text className="text-xs text-slate-500 dark:text-slate-400 text-center">
                No recent jobs found.
              </Text>
            </View>
          ) : (
            recentJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                matchScore={job.matchScore}
                onPress={() =>
                  router.push({
                    pathname: "/job/[id]",
                    params: {
                      id: job.id,
                      jobData: JSON.stringify(job),
                      matchScore: job.matchScore?.toString() ?? "",
                    },
                  })
                }
                onToggleSave={() =>
                  toggleSave.mutate({
                    jobId: job.id,
                    isSaved: Boolean(job.is_saved),
                  })
                }
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
