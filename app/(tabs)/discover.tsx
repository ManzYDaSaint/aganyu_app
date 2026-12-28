import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
  ScrollView,
} from "react-native";
import { ListSkeleton } from "../../src/components/Skeleton";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Search, SlidersHorizontal, X } from "lucide-react-native";
import {
  useInfiniteSeekerJobs,
  useJobRecommendations,
  useToggleSaveJob,
} from "../../src/hooks/useJobs";
import { useSeekerProfile } from "../../src/hooks/useProfile";
import { JobCard } from "../../src/components/JobCard";

const FILTERS = ["All", "Recommended", "Remote", "Full-Time", "Internships"] as const;

export default function DiscoverScreen() {
  const router = useRouter();
  const { filter: routeFilter } = useLocalSearchParams<{ filter?: string }>();
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedMode, setSelectedMode] = useState("All");
  const [selectedJobType, setSelectedJobType] = useState("All");

  useEffect(() => {
    if (routeFilter && FILTERS.includes(routeFilter as (typeof FILTERS)[number])) {
      setActiveFilter(routeFilter as (typeof FILTERS)[number]);
    }
  }, [routeFilter]);

  const WORK_MODE_MAP: Record<string, string> = {
    "On-site": "ON_SITE",
    Hybrid: "HYBRID",
    Remote: "REMOTE",
  };
  const JOB_TYPE_MAP: Record<string, string> = {
    "Full-Time": "FULL_TIME",
    "Part-Time": "PART_TIME",
    Internship: "INTERNSHIP",
    Contract: "CONTRACT",
  };

  const rawWorkMode =
    activeFilter === "Remote"
      ? "Remote"
      : selectedMode !== "All"
      ? selectedMode
      : undefined;
  const effectiveWorkMode = rawWorkMode ? WORK_MODE_MAP[rawWorkMode] ?? rawWorkMode : undefined;

  const rawType =
    activeFilter === "Full-Time"
      ? "Full-Time"
      : activeFilter === "Internships"
      ? "Internship"
      : selectedJobType !== "All"
      ? selectedJobType
      : undefined;
  const effectiveType = rawType ? JOB_TYPE_MAP[rawType] ?? rawType : undefined;

  const { data: profile } = useSeekerProfile();
  const {
    data: recData,
    isLoading: recLoading,
    refetch: refetchRec,
  } = useJobRecommendations(10);
  const {
    data: jobsData,
    isLoading: jobsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchJobs,
  } = useInfiniteSeekerJobs({
    limit: 15,
    query: searchQuery.trim() || undefined,
    location: selectedLocation !== "All" ? selectedLocation : undefined,
    workMode: effectiveWorkMode,
    type: effectiveType,
  });
  const toggleSave = useToggleSaveJob();

  const recommendations = recData?.recommendations ?? [];
  const allJobs = jobsData?.pages.flatMap((p) => p.jobs) ?? [];

  const combined =
    activeFilter === "Recommended" && recommendations.length > 0
      ? recommendations
      : allJobs.map((job) => ({ job, matchScore: job.matchScore }));

  const isLoading =
    activeFilter === "Recommended"
      ? recLoading || (recommendations.length === 0 && jobsLoading)
      : jobsLoading;

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <FlatList
        data={combined}
        keyExtractor={(item) => item.job.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator size="small" color="#059669" className="py-4" />
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              refetchRec();
              refetchJobs();
            }}
            tintColor="#059669"
          />
        }
        ListHeaderComponent={
          <View className="mb-3">
            <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl px-3.5 py-2.5 mb-3">
              <Search size={16} color="#64748b" />
              <TextInput
                className="flex-1 ml-2.5 text-sm text-slate-900 dark:text-white"
                placeholder="Search role, company, or location..."
                placeholderTextColor="#94a3b8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity
                onPress={() => setFilterModalVisible(true)}
                className="bg-emerald-50 dark:bg-emerald-950 p-2 rounded-xl ml-2"
                hitSlop={8}
              >
                <SlidersHorizontal size={16} color="#059669" />
              </TouchableOpacity>
            </View>
            <View className="flex-row gap-2">
            {FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  onPress={() => setActiveFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    active
                      ? "bg-brand-primary border-brand-primary"
                      : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              );
            })}
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ListSkeleton />
          ) : (
            <Text className="text-center text-sm text-slate-500 mt-10">
              No matching jobs found.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <JobCard
            job={item.job}
            matchScore={item.matchScore}
            candidateSkills={profile?.skills ?? []}
            onPress={() =>
              router.push({
                pathname: "/job/[id]",
                params: {
                  id: item.job.id,
                  jobData: JSON.stringify(item.job),
                  matchScore: item.matchScore?.toString() ?? "",
                },
              })
            }
            onToggleSave={() =>
              toggleSave.mutate({
                jobId: item.job.id,
                isSaved: Boolean(item.job.is_saved),
              })
            }
          />
        )}
      />
      <Modal visible={filterModalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white dark:bg-surface-card-dark rounded-t-3xl p-6 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                Filter Jobs
              </Text>
              <TouchableOpacity
                onPress={() => setFilterModalVisible(false)}
                hitSlop={8}
              >
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-slate-500 mb-2">
                Location
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {["All", "Lilongwe", "Blantyre", "Zomba", "Mzuzu"].map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setSelectedLocation(d)}
                    className={`px-3.5 py-1.5 rounded-full border ${
                      selectedLocation === d
                        ? "bg-brand-primary border-brand-primary"
                        : "border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        selectedLocation === d
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-bold text-slate-500 mb-2">
                Working Mode
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {["All", "On-site", "Hybrid", "Remote"].map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setSelectedMode(m)}
                    className={`px-3.5 py-1.5 rounded-full border ${
                      selectedMode === m
                        ? "bg-brand-primary border-brand-primary"
                        : "border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        selectedMode === m
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-bold text-slate-500 mb-2">
                Job Type
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-6">
                {["All", "Full-Time", "Part-Time", "Internship", "Contract"].map(
                  (t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setSelectedJobType(t)}
                      className={`px-3.5 py-1.5 rounded-full border ${
                        selectedJobType === t
                          ? "bg-brand-primary border-brand-primary"
                          : "border-surface-border dark:border-surface-border-dark"
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          selectedJobType === t
                            ? "text-white"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </ScrollView>

            <View className="flex-row gap-3 pt-2">
              <TouchableOpacity
                onPress={() => {
                  setSelectedLocation("All");
                  setSelectedMode("All");
                  setSelectedJobType("All");
                }}
                className="flex-1 bg-slate-200 dark:bg-slate-800 py-3.5 rounded-full items-center"
              >
                <Text className="text-slate-800 dark:text-white font-semibold">
                  Reset
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (
                    activeFilter === "Recommended" &&
                    (selectedLocation !== "All" ||
                      selectedMode !== "All" ||
                      selectedJobType !== "All")
                  ) {
                    setActiveFilter("All");
                  }
                  setFilterModalVisible(false);
                }}
                className="flex-1 bg-brand-primary py-3.5 rounded-full items-center"
              >
                <Text className="text-white font-semibold">Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
