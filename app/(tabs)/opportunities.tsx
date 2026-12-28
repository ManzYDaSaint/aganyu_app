import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Share,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowUpRight, Clock, MapPin, Search, Share2, ShieldCheck } from "lucide-react-native";
import { useInfiniteOpportunities } from "../../src/hooks/useJobs";
import { ListSkeleton } from "../../src/components/Skeleton";

const TYPES = ["ALL", "INTERNSHIP", "SCHOLARSHIP", "ATTACHMENT"] as const;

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

export default function OpportunitiesScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] =
    useState<(typeof TYPES)[number]>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteOpportunities(
    selectedType === "ALL" ? undefined : selectedType,
    15
  );

  const opportunities = (
    data?.pages.flatMap((p) => p.opportunities) ?? []
  ).filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const hay = `${item.title ?? ""} ${item.organization_name ?? ""} ${
      item.target_region ?? ""
    }`.toLowerCase();
    return hay.includes(q);
  });

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <View className="px-4 pt-3 pb-2">
        <View className="flex-row items-center bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl px-3.5 py-2.5 mb-2.5">
          <Search size={16} color="#64748b" />
          <TextInput
            className="flex-1 ml-2.5 text-sm text-slate-900 dark:text-white"
            placeholder="Search scholarships, internships..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <View className="flex-row gap-2">
        {TYPES.map((type) => {
          const active = selectedType === type;
          return (
            <TouchableOpacity
              key={type}
              onPress={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-full border ${
                active
                  ? "bg-brand-secondary border-brand-secondary"
                  : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  active ? "text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {type === "ALL" ? "All" : type}
              </Text>
            </TouchableOpacity>
          );
        })}
        </View>
      </View>

      <FlatList
        data={opportunities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator size="small" color="#4f46e5" className="py-4" />
          ) : undefined
        }
        ListEmptyComponent={
          isLoading ? (
            <ListSkeleton />
          ) : (
            <Text className="text-center text-sm text-slate-500 mt-10">
              No opportunities available right now.
            </Text>
          )
        }
        renderItem={({ item }) => {
          const rawItem = item as unknown as Record<string, any>;
          const targetRegion = rawItem.target_region ?? item.target_region;
          const amountOffered =
            rawItem.amount_offered ?? rawItem.amount ?? rawItem.funding_amount;

          const openOpportunity = () =>
            router.push({
              pathname: "/opportunity/[slug]",
              params: {
                slug: item.slug,
                opportunityData: JSON.stringify(item),
              },
            });

          const handleShare = () => {
            Share.share({
              message: `${item.title} — ${item.organization_name}${
                amountOffered ? ` (${amountOffered})` : ""
              }`,
            }).catch(() => {});
          };

          return (
            <View className="bg-white dark:bg-surface-card-dark border border-slate-100 dark:border-surface-border-dark rounded-2xl p-4 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1 mr-2">
                  <Text
                    numberOfLines={1}
                    className="text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    {item.organization_name}
                  </Text>
                  {item.verified && (
                    <ShieldCheck size={13} color="#059669" className="ml-1" />
                  )}
                </View>
                <View className="bg-indigo-50/80 dark:bg-indigo-950/70 px-2.5 py-0.5 rounded-full">
                  <Text className="text-[10px] font-semibold tracking-wide text-brand-secondary uppercase">
                    {item.category}
                  </Text>
                </View>
              </View>

              <Text
                numberOfLines={2}
                className="text-[15px] font-bold leading-snug text-slate-900 dark:text-white mb-2.5"
              >
                {item.title}
              </Text>

              <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1.5 mb-3">
                {targetRegion && (
                  <View className="flex-row items-center">
                    <MapPin size={12} color="#64748b" />
                    <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                      {targetRegion}
                    </Text>
                  </View>
                )}
                {item.deadline && (
                  <View className="flex-row items-center">
                    <Clock size={12} color="#d97706" />
                    <Text className="text-xs font-medium text-brand-warning ml-1">
                      Exp: {formatExpiryDate(item.deadline)}
                    </Text>
                  </View>
                )}
                {amountOffered && (
                  <View className="bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                    <Text className="text-xs font-semibold text-brand-primary">
                      {amountOffered}
                    </Text>
                  </View>
                )}
              </View>

              {(item.host_institution || item.gender_eligibility) && (
                <View className="flex-row flex-wrap gap-2 mb-3">
                  {item.host_institution && (
                    <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                      <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        Host Institution: {item.host_institution}
                      </Text>
                    </View>
                  )}
                  {item.gender_eligibility && (
                    <View className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                      <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                       Gender: {item.gender_eligibility}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              <View className="flex-row items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                <TouchableOpacity
                  onPress={openOpportunity}
                  activeOpacity={0.85}
                  className="flex-1 bg-brand-secondary py-2.5 rounded-xl flex-row items-center justify-center"
                >
                  <Text className="text-xs font-semibold text-white mr-1">
                    View Opportunity
                  </Text>
                  <ArrowUpRight size={14} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleShare}
                  activeOpacity={0.8}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <Share2 size={15} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
