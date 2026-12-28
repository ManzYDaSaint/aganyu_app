import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  ActivityIndicator,
  Alert,
  Linking,
  Share,
  useColorScheme,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Briefcase,
  CheckCircle2,
  Share2,
  Bookmark,
} from "lucide-react-native";
import { Job } from "../../src/types/jobs";
import { useApplyJob, useToggleSaveJob } from "../../src/hooks/useJobs";
import { useSubscription } from "../../src/hooks/usePremium";

export default function JobDetailScreen() {
  const router = useRouter();
  const { id, jobData, matchScore } = useLocalSearchParams<{
    id: string;
    jobData?: string;
    matchScore?: string;
  }>();

  const job: Job | null = jobData ? JSON.parse(jobData) : null;
  const insets = useSafeAreaInsets();
  const applyMutation = useApplyJob();
  const toggleSave = useToggleSaveJob();
  const { data: subStatus } = useSubscription();
  const isPremium = Boolean(subStatus?.isPremium);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [coverNote, setCoverNote] = useState("");
  const [applied, setApplied] = useState(Boolean(job?.has_applied));
  const [isSaved, setIsSaved] = useState(Boolean(job?.is_saved));

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
        <Text className="text-slate-500">Job not found.</Text>
      </View>
    );
  }

  const rawJob = job as Record<string, any>;
  const companyName =
    rawJob.display_company_name ??
    job.employer?.name ??
    (job.employer as any)?.company_name ??
    rawJob.employer_name ??
    rawJob.company_name ??
    "Aganyu Employer";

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

  const applyMode = job.application_method;

  const applyEmail =
    rawJob.apply_email ?? rawJob.application_email ?? rawJob.contact_email;
  const applyUrl =
    rawJob.application_url ?? rawJob.external_url;

  const isApplyDisabled =
    (applyMode !== "one_tap" &&
      applyMode !== "email" &&
      applyMode !== "external_url") ||
    (applyMode === "email" && !applyEmail) ||
    (applyMode === "external_url" && !applyUrl);

  const handleApply = async () => {
    if (applyMode === "email" && applyEmail) {
      const subject = encodeURIComponent(`Application for ${job.title}`);
      const body = encodeURIComponent(coverNote.trim());
      await Linking.openURL(`mailto:${applyEmail}?subject=${subject}&body=${body}`);
      return;
    }

    if (applyMode === "external_url" && applyUrl) {
      await Linking.openURL(applyUrl);
      return;
    }

    if (applyMode !== "one_tap") {
      return;
    }

    try {
      await applyMutation.mutateAsync({
        jobId: id,
        coverNote: coverNote.trim() || undefined,
        screeningAnswers:
          Object.keys(answers).length > 0 ? answers : undefined,
      });
      setApplied(true);
      Alert.alert("Application Submitted", "Track your status in the Applications tab.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert(
        "Submission Failed",
        err instanceof Error ? err.message : "Could not submit application."
      );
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
          {job.title}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        {/* Header Card */}
        <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-3xl p-4 mb-4">
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-row items-center flex-1 mr-2">
              <Text
                className="text-sm font-semibold text-slate-600 dark:text-slate-300"
                numberOfLines={1}
              >
                {companyName}
              </Text>
              {job.employer?.verified && (
                <ShieldCheck size={15} color="#059669" className="ml-1.5" />
              )}
            </View>
            <View className="flex-row items-center gap-1.5">
              {matchScore ? (
                <View className="bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                  <Text className="text-xs font-bold text-brand-primary dark:text-brand-primary-dark">
                    {matchScore}% Match
                  </Text>
                </View>
              ) : null}
              {isPremium && (
                <View className="bg-amber-100 dark:bg-amber-900/40 px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    Priority
                  </Text>
                </View>
              )}
              {job.deadline && (
                <View className="bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-semibold text-brand-warning">
                    Exp: {job.deadline}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Text className="text-xl font-bold text-slate-900 dark:text-white mb-3">
            {job.title}
          </Text>

          {(matchScore || job.matchReasons?.length || job.matchBreakdown) && (
            <View className="mb-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 border border-surface-border dark:border-surface-border-dark">
              {isPremium ? (
                <View>
                  <Text className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                    AI Match Breakdown
                  </Text>
                  {job.matchBreakdown && (
                    <View className="flex-row flex-wrap gap-2 mb-2">
                      {Object.entries(job.matchBreakdown).map(([key, val]: [string, any]) => {
                        const score = typeof val === "object" ? val?.score : val;
                        if (score === undefined || score === null) return null;
                        return (
                          <View
                            key={key}
                            className="bg-emerald-50 dark:bg-emerald-950 px-2 py-1 rounded-lg"
                          >
                            <Text className="text-[11px] font-semibold text-brand-primary capitalize">
                              {key}: {score}%
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  )}
                  {job.matchReasons && job.matchReasons.length > 0 && (
                    <View className="gap-1">
                      {job.matchReasons.map((reason, idx) => (
                        <Text
                          key={idx}
                          className="text-xs text-slate-600 dark:text-slate-300"
                        >
                          • {reason}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                <TouchableOpacity onPress={() => router.push("/premium")}>
                  <Text className="text-xs font-semibold text-brand-primary">
                    Unlock Full AI Match Breakdown & Reasons with Premium →
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View className="gap-1.5">
            {(job.location || experienceLabel) && (
              <View className="flex-row items-center gap-1.5">
                {job.location && (
                  <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                    <MapPin size={12} color="#64748b" />
                    <Text className="text-xs font-medium text-slate-600 dark:text-slate-300 ml-1">
                      {job.location}
                    </Text>
                  </View>
                )}
                {experienceLabel && (
                  <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                    <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {experienceLabel}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View className="flex-row flex-wrap items-center gap-1.5">
              {job.qualification && (
                <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {job.qualification}
                  </Text>
                </View>
              )}
              {job.work_mode && (
                <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  <Briefcase size={12} color="#64748b" />
                  <Text className="text-xs font-medium text-slate-600 dark:text-slate-300 ml-1">
                    {job.work_mode}
                  </Text>
                </View>
              )}
              {job.salary_preview && (
                <View className="bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                  <Text className="text-xs font-bold text-brand-primary dark:text-brand-primary-dark">
                    {job.salary_preview}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Description */}
        <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
          <Text className="text-sm font-bold text-slate-900 dark:text-white mb-2">
            Job Overview
          </Text>
          <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5">
            {job.description ?? "No description provided."}
          </Text>
        </View>

        {/* Knockout Screening Questions */}
        {job.screening_questions && job.screening_questions.length > 0 && (
          <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
            <Text className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Screening Questions
            </Text>
            {job.screening_questions.map((q) => (
              <View key={q.id} className="mb-4">
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  {q.question}
                </Text>
                {q.type === "boolean" ? (
                  <View className="flex-row items-center">
                    <Switch
                      value={Boolean(answers[q.id])}
                      onValueChange={(val) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: val }))
                      }
                      trackColor={{ true: "#059669" }}
                    />
                    <Text className="text-xs text-slate-600 dark:text-slate-300 ml-2">
                      {answers[q.id] ? "Yes" : "No"}
                    </Text>
                  </View>
                ) : q.type === "multiple_choice" && q.options ? (
                  <View className="flex-row flex-wrap gap-2">
                    {q.options.map((opt) => {
                      const selected = answers[q.id] === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`px-3 py-1.5 rounded-lg border ${
                            selected
                              ? "bg-brand-primary border-brand-primary"
                              : "border-surface-border dark:border-surface-border-dark"
                          }`}
                        >
                          <Text
                            className={`text-xs ${
                              selected
                                ? "text-white font-semibold"
                                : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <TextInput
                    className="bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white"
                    placeholder="Your answer..."
                    placeholderTextColor="#94a3b8"
                    value={(answers[q.id] as string) ?? ""}
                    onChangeText={(text) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: text }))
                    }
                  />
                )}
              </View>
            ))}
          </View>
        )}

      </ScrollView>

      {/* Sticky Bottom Action Bar: Share (left) | Submit (center) | Save (right) */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-surface-card-dark border-t border-surface-border dark:border-surface-border-dark px-4 pt-3 flex-row items-center gap-2.5"
      >
        <TouchableOpacity
          onPress={() =>
            Share.share({
              message: `${job.title} at ${companyName} — Apply on Aganyu: https://aganyu.com/jobs/${job.id}`,
            })
          }
          className="bg-slate-100 dark:bg-slate-800 p-3.5 rounded-full"
          hitSlop={8}
        >
          <Share2 size={18} color="#64748b" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleApply}
          disabled={applied || applyMutation.isPending || isApplyDisabled}
          className={`flex-1 py-3.5 rounded-full flex-row items-center justify-center ${
            applied || isApplyDisabled
              ? "bg-slate-300 dark:bg-slate-700"
              : "bg-brand-primary"
          }`}
        >
          {applyMutation.isPending ? (
            <ActivityIndicator color="#ffffff" />
          ) : applied ? (
            <>
              <CheckCircle2 size={18} color="#475569" />
              <Text className="text-slate-700 dark:text-slate-200 font-semibold ml-2">
                Applied — In Review
              </Text>
            </>
          ) : (
            <Text
              className={`font-semibold text-base ${
                isApplyDisabled
                  ? "text-slate-500 dark:text-slate-400"
                  : "text-white"
              }`}
            >
              Submit Application
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            const next = !isSaved;
            setIsSaved(next);
            toggleSave.mutate({ jobId: job.id, isSaved: !next });
          }}
          className={`p-3.5 rounded-full ${
            isSaved
              ? "bg-emerald-50 dark:bg-emerald-950"
              : "bg-slate-100 dark:bg-slate-800"
          }`}
          hitSlop={8}
        >
          <Bookmark
            size={18}
            color={isSaved ? "#059669" : "#64748b"}
            fill={isSaved ? "#059669" : "transparent"}
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
