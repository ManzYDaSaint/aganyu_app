import { View, Text } from "react-native";
import { Sparkles } from "lucide-react-native";
import { calculateProfileStrength } from "../utils/profileStrength";
import { SeekerProfile } from "../types/profile";

export function ProfileStrengthCard({
  profile,
}: {
  profile?: Partial<SeekerProfile> | null;
}) {
  const { score, nextPrompt } = calculateProfileStrength(profile);

  const barColor =
    score >= 80
      ? "bg-brand-primary"
      : score >= 50
      ? "bg-brand-warning"
      : "bg-brand-danger";

  return (
    <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <Sparkles size={18} color="#059669" />
          <Text className="text-sm font-semibold text-slate-900 dark:text-white ml-2">
            Profile Strength
          </Text>
        </View>
        <Text className="text-sm font-bold text-brand-primary">{score}%</Text>
      </View>

      <View className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-2.5">
        <View
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </View>

      <Text className="text-xs text-slate-600 dark:text-slate-300">
        {nextPrompt}
      </Text>
    </View>
  );
}
