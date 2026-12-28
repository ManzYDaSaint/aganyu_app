import { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  useColorScheme,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  MapPin,
  Share2,
  ShieldCheck,
} from "lucide-react-native";
import { apiFetch } from "../../src/lib/api";
import { Opportunity } from "../../src/types/jobs";
import { DetailSkeleton } from "../../src/components/Skeleton";

function formatExpiryDate(dateStr?: string) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function OpportunityDetailScreen() {
  const { slug, opportunityData } = useLocalSearchParams<{
    slug: string;
    opportunityData?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === "dark" ? "#f8fafc" : "#0f172a";

  const parsedInitial: Opportunity | undefined = opportunityData
    ? (() => {
        try {
          return JSON.parse(opportunityData);
        } catch {
          return undefined;
        }
      })()
    : undefined;

  const { data: fetchedOpportunity, isLoading } = useQuery({
    queryKey: ["opportunities", slug],
    queryFn: () => apiFetch<Opportunity>(`/api/opportunities/${slug}`),
    enabled: Boolean(slug),
  });

  const opportunity = fetchedOpportunity ?? parsedInitial;

  useEffect(() => {
    if (!slug) return;
    apiFetch("/api/opportunities/view", {
      method: "POST",
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  }, [slug]);

  if (isLoading && !opportunity) {
    return (
      <SafeAreaView
        edges={["top"]}
        className="flex-1 bg-surface-light dark:bg-surface-dark"
      >
        <Stack.Screen options={{ headerShown: false }} />
        <DetailSkeleton />
      </SafeAreaView>
    );
  }

  if (!opportunity) {
    return (
      <SafeAreaView
        edges={["top"]}
        className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark px-6"
      >
        <Stack.Screen options={{ headerShown: false }} />
        <Text className="text-slate-500 dark:text-slate-400 text-center mb-4">
          Opportunity not found.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="px-5 py-2.5 rounded-full bg-brand-secondary"
        >
          <Text className="text-white font-semibold text-sm">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const orgName = opportunity.organization_name;
  const oppType = opportunity.category;
  const targetRegion = opportunity.target_region;
  const amountOffered = opportunity.funding_amount;
  const applyUrl = opportunity.application_url;
  const rawOpp = opportunity as unknown as Record<string, any>;
  const eligibility =
    rawOpp.eligibility ?? rawOpp.requirements ?? rawOpp.qualifications;
  const benefits =
    rawOpp.benefits ?? rawOpp.funding_details ?? rawOpp.stipend;
  const howToApply =
    rawOpp.how_to_apply ?? rawOpp.application_instructions;
  const duration = rawOpp.duration;
  const studyLevel = rawOpp.study_level ?? rawOpp.field_of_study;

  const handleShare = () => {
    Share.share({
      message: `${opportunity.title} — ${orgName}${
        amountOffered ? ` (${amountOffered})` : ""
      }`,
    }).catch(() => {});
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
          {opportunity.title}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 110 + insets.bottom,
        }}
      >
        {/* Header Card */}
        <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center flex-1 mr-2">
              <Text
                numberOfLines={1}
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {orgName}
              </Text>
              {opportunity.verified && (
                <ShieldCheck size={15} color="#059669" className="ml-1.5" />
              )}
            </View>
            <View className="bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-full">
              <Text className="text-[11px] font-semibold text-brand-secondary uppercase">
                {oppType}
              </Text>
            </View>
          </View>

          <Text className="text-xl font-bold text-slate-900 dark:text-white mb-3">
            {opportunity.title}
          </Text>

          <View className="flex-row flex-wrap items-center gap-3">
            {targetRegion && (
              <View className="flex-row items-center">
                <MapPin size={14} color="#64748b" />
                <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                  {targetRegion}
                </Text>
              </View>
            )}
            {opportunity.deadline && (
              <View className="flex-row items-center">
                <Clock size={14} color="#d97706" />
                <Text className="text-xs font-semibold text-brand-warning ml-1">
                  Exp: {formatExpiryDate(opportunity.deadline)}
                </Text>
              </View>
            )}
            {amountOffered && (
              <View className="bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                <Text className="text-xs font-bold text-brand-primary dark:text-brand-primary-dark">
                  {amountOffered}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Overview */}
        <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
          <Text className="text-sm font-bold text-slate-900 dark:text-white mb-2">
            Overview
          </Text>
          <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5">
            {opportunity.description ?? "No additional details provided."}
          </Text>
          {(opportunity.host_institution || opportunity.gender_eligibility) && (
            <View className="flex-row flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              {opportunity.host_institution && (
                <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    Host: {opportunity.host_institution}
                  </Text>
                </View>
              )}
              {opportunity.gender_eligibility && (
                <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    Gender: {opportunity.gender_eligibility}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        {opportunity.education_requirements && (
          <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
            <Text className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Education Requirements
            </Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5">
              {opportunity.education_requirements}
            </Text>
          </View>
        )}

        {opportunity.eligibility_requirements && (
          <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
            <Text className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Eligibility Requirements
            </Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5">
              {opportunity.eligibility_requirements}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-surface-card-dark border-t border-surface-border dark:border-surface-border-dark px-4 pt-3 flex-row items-center gap-3"
      >
        <TouchableOpacity
          onPress={handleShare}
          className="p-3.5 rounded-full bg-slate-100 dark:bg-slate-800"
          hitSlop={8}
        >
          <Share2 size={18} color="#64748b" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (applyUrl) Linking.openURL(applyUrl);
          }}
          disabled={!applyUrl}
          className={`flex-1 py-3.5 rounded-full flex-row items-center justify-center ${
            applyUrl ? "bg-brand-secondary" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <Text
            className={`font-semibold text-base mr-1.5 ${
              applyUrl ? "text-white" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {applyUrl ? "Apply Now" : "Application Link Unavailable"}
          </Text>
          {applyUrl && <ArrowUpRight size={17} color="#ffffff" />}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
