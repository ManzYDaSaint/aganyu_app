import { View, Text, TouchableOpacity, Image, Share } from "react-native";
import {
  ArrowRight,
  Bookmark,
  MapPin,
  ShieldCheck,
  Briefcase,
  Share2,
} from "lucide-react-native";
import { Job } from "../types/jobs";
import { useSavedJobs } from "../hooks/useApplications";

export function JobCard({
  job,
  matchScore,
  onPress,
  onToggleSave,
}: {
  job: Job;
  matchScore?: number;
  candidateSkills?: string[];
  onPress: () => void;
  onToggleSave: () => void;
}) {
  const { data: savedJobs = [] } = useSavedJobs();
  const isSaved =
    Boolean(job.is_saved) ||
    savedJobs.some((s) => s.job?.id === job.id || (s as any).job_id === job.id);
  const companyName =
    (job as any).display_company_name ??
    job.employer?.name ??
    (job.employer as any)?.company_name ??
    (job as any).employer_name ??
    (job as any).company_name ??
    "Aganyu Employer";

  const rawJob = job as Record<string, any>;
  const rawExp =
    rawJob.minimum_years_experience ??
    job.experience ??
    rawJob.experience_required ??
    rawJob.min_experience ??
    rawJob.years_of_experience ??
    rawJob.experience_level ??
    rawJob.seniority_level;

  const experienceLabel =
    rawExp !== undefined && rawExp !== null && rawExp !== ""
      ? typeof rawExp === "number"
        ? `${rawExp}+ yrs exp`
        : String(rawExp)
      : null;

  const scoreBadgeStyle =
    matchScore === undefined
      ? null
      : {
          bg: "bg-emerald-50 dark:bg-emerald-950",
          text: "text-brand-primary dark:text-brand-primary-dark",
        };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-3xl p-4 mb-3.5 shadow-sm"
    >
      {/* Top Row: Avatar + Company + Match/Expiry */}
      <View className="flex-row items-start justify-between mb-2.5">
        <View className="flex-row items-center flex-1 mr-2">
          {job.employer?.logo_url ? (
            <Image
              source={{ uri: `${job.employer.logo_url}?width=80&quality=70` }}
              className="h-11 w-11 rounded-2xl bg-slate-100 mr-3"
            />
          ) : (
            <View className="h-11 w-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 items-center justify-center mr-3">
              <Text className="text-sm font-bold text-brand-primary dark:text-brand-primary-dark">
                {(companyName.trim() || "A").charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
                numberOfLines={1}
              >
                {companyName}
              </Text>
              {job.employer?.verified && (
                <ShieldCheck size={14} color="#059669" className="ml-1" />
              )}
            </View>
            <Text
              className="text-base font-bold text-slate-900 dark:text-white mt-0.5"
              numberOfLines={2}
            >
              {job.title}
            </Text>
          </View>
        </View>

        <View className="items-end gap-1">
          {matchScore !== undefined && scoreBadgeStyle && (
            <View className={`px-2.5 py-1 rounded-full ${scoreBadgeStyle.bg}`}>
              <Text className={`text-[11px] font-bold ${scoreBadgeStyle.text}`}>
                {matchScore}% Match
              </Text>
            </View>
          )}
          {job.deadline && (
            <View className="bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
              <Text className="text-[10px] font-semibold text-brand-warning">
                Exp: {job.deadline}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Soft Metadata Pills */}
      <View className="gap-1.5 mb-3">
        {(job.location || experienceLabel) && (
          <View className="flex-row items-center justify-between gap-1.5">
            {job.location && (
              <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                <MapPin size={11} color="#64748b" />
                <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300 ml-1">
                  {job.location}
                </Text>
              </View>
            )}
            {experienceLabel && (
              <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {experienceLabel}
                </Text>
              </View>
            )}
          </View>
        )}

        <View className="flex-row flex-wrap items-center gap-1.5">
          {job.qualification && (
            <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
              <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {job.qualification}
              </Text>
            </View>
          )}
          {job.work_mode && (
            <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
              <Briefcase size={11} color="#64748b" />
              <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300 ml-1">
                {job.work_mode}
              </Text>
            </View>
          )}
          {job.salary_preview && (
            <View className="bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
              <Text className="text-[11px] font-bold text-brand-primary dark:text-brand-primary-dark">
                {job.salary_preview}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Action Bar: Share (left) | Apply (center) | Save (right) */}
      <View className="flex-row items-center gap-2 pt-2.5 border-t border-surface-border dark:border-surface-border-dark">
        <TouchableOpacity
          onPress={() =>
            Share.share({
              message: `${job.title} at ${companyName} — Apply on Aganyu: https://aganyu.com/jobs/${job.id}`,
            })
          }
          className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-full"
          hitSlop={8}
        >
          <Share2 size={15} color="#64748b" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center justify-center bg-brand-primary py-2 rounded-full">
          <Text className="text-xs font-bold text-white mr-1">Apply</Text>
          <ArrowRight size={13} color="#ffffff" />
        </View>

        <TouchableOpacity
          onPress={onToggleSave}
          className={`p-2.5 rounded-full ${
            isSaved
              ? "bg-emerald-50 dark:bg-emerald-950"
              : "bg-slate-100 dark:bg-slate-800"
          }`}
          hitSlop={8}
        >
          <Bookmark
            size={15}
            color={isSaved ? "#059669" : "#64748b"}
            fill={isSaved ? "#059669" : "transparent"}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
