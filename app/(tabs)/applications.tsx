import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { ListSkeleton } from "../../src/components/Skeleton";
import { useRouter } from "expo-router";
import { CheckCircle2, Circle, XCircle } from "lucide-react-native";
import { useAuth } from "../../src/context/AuthContext";
import { useApplications } from "../../src/hooks/useApplications";
import { ApplicationStatus } from "../../src/types/applications";

const STAGES: ApplicationStatus[] = [
  "SUBMITTED",
  "SCREENING",
  "SHORTLISTED",
  "INTERVIEWING",
  "HIRED",
];

function StageStepper({ status }: { status: ApplicationStatus }) {
  if (status === "REJECTED") {
    return (
      <View className="flex-row items-center mt-3 bg-rose-50 dark:bg-rose-950 px-3 py-2 rounded-xl">
        <XCircle size={14} color="#e11d48" />
        <Text className="text-xs font-semibold text-brand-danger ml-2">
          Application Not Selected
        </Text>
      </View>
    );
  }

  const currentIndex = STAGES.indexOf(status);

  return (
    <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-surface-border dark:border-surface-border-dark">
      {STAGES.map((stage, idx) => {
        const done = idx <= currentIndex;
        return (
          <View key={stage} className="items-center flex-1">
            {done ? (
              <CheckCircle2 size={16} color="#059669" />
            ) : (
              <Circle size={16} color="#cbd5e1" />
            )}
            <Text
              className={`text-[9px] mt-1 font-semibold ${
                done ? "text-brand-primary" : "text-slate-400"
              }`}
              numberOfLines={1}
            >
              {stage}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function ApplicationsScreen() {
  const router = useRouter();
  const { me } = useAuth();
  const { data: applications = [], isLoading } = useApplications(me?.profile?.id);

  const appliedCount = applications.length;
  const shortlistedCount = applications.filter(
    (a) => a.status === "SHORTLISTED"
  ).length;
  const interviewCount = applications.filter(
    (a) => a.status === "INTERVIEWING"
  ).length;

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View className="flex-row gap-2 mb-4">
            <View className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl p-3 items-center">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                {appliedCount}
              </Text>
              <Text className="text-[11px] text-slate-500">Applied</Text>
            </View>
            <View className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl p-3 items-center">
              <Text className="text-lg font-bold text-brand-primary">
                {shortlistedCount}
              </Text>
              <Text className="text-[11px] text-slate-500">Shortlisted</Text>
            </View>
            <View className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl p-3 items-center">
              <Text className="text-lg font-bold text-brand-secondary">
                {interviewCount}
              </Text>
              <Text className="text-[11px] text-slate-500">Interviews</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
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
            <Text className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.employer?.name ?? item.job?.employer?.name ?? "Employer"}
            </Text>
            <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {item.job?.title ?? "Role"}
            </Text>
            <StageStepper status={item.status} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
