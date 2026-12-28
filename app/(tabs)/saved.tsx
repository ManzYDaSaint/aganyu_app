import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { ListSkeleton } from "../../src/components/Skeleton";
import { useRouter } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import {
  useApplications,
  useSavedJobs,
} from "../../src/hooks/useApplications";
import { useToggleSaveJob } from "../../src/hooks/useJobs";
import { JobCard } from "../../src/components/JobCard";

export default function SavedAndAppsScreen() {
  const router = useRouter();
  const { me } = useAuth();
  const [segment, setSegment] = useState<"saved" | "apps">("saved");

  const { data: savedJobs = [], isLoading: savedLoading } = useSavedJobs();
  const { data: applications = [], isLoading: appsLoading } = useApplications(
    me?.profile?.id
  );
  const toggleSave = useToggleSaveJob();

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <View className="px-4 pt-3 pb-2">
        {/* Segmented Switcher */}
        <View className="flex-row bg-slate-200 dark:bg-slate-800 p-1 rounded-xl mb-3">
          <TouchableOpacity
            onPress={() => setSegment("saved")}
            className={`flex-1 py-2 rounded-lg items-center ${
              segment === "saved" ? "bg-white dark:bg-slate-700" : ""
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                segment === "saved"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Saved ({savedJobs.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSegment("apps")}
            className={`flex-1 py-2 rounded-lg items-center ${
              segment === "apps" ? "bg-white dark:bg-slate-700" : ""
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                segment === "apps"
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Applications ({applications.length})
            </Text>
          </TouchableOpacity>
        </View>

      </View>

      {segment === "saved" ? (
        <FlatList
          data={savedJobs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            savedLoading ? (
              <ListSkeleton />
            ) : (
              <Text className="text-center text-sm text-slate-500 mt-10">
                No saved jobs yet.
              </Text>
            )
          }
          renderItem={({ item }) => (
            <JobCard
              job={{ ...item.job, is_saved: true }}
              onPress={() =>
                router.push({
                  pathname: "/job/[id]",
                  params: {
                    id: item.job.id,
                    jobData: JSON.stringify(item.job),
                  },
                })
              }
              onToggleSave={() =>
                toggleSave.mutate({ jobId: item.job.id, isSaved: true })
              }
            />
          )}
        />
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            appsLoading ? (
              <ListSkeleton />
            ) : (
              <Text className="text-center text-sm text-slate-500 mt-10">
                You haven&apos;t applied to any jobs yet.
              </Text>
            )
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/application/[id]",
                  params: { id: item.id },
                })
              }
              activeOpacity={0.85}
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-3"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1 mr-2">
                  <Text className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.employer?.name ?? item.job?.employer?.name ?? "Employer"}
                  </Text>
                  <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {item.job?.title ?? "Role"}
                  </Text>
                </View>
                <View className="bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                  <Text className="text-xs font-bold text-brand-primary dark:text-brand-primary-dark">
                    {item.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
