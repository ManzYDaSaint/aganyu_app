import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Eye, EyeOff, Shield } from "lucide-react-native";
import { VisibilityMode } from "../types/profile";
import { useToast } from "../context/ToastContext";

const OPTIONS: { value: VisibilityMode; label: string; icon: typeof Eye }[] = [
  { value: "PUBLIC", label: "Public", icon: Eye },
  { value: "ANONYMOUS", label: "Anonymous", icon: Shield },
  { value: "HIDDEN", label: "Hidden", icon: EyeOff },
];

export function VisibilitySwitcher({
  value,
  onChange,
  isUpdating,
}: {
  value: VisibilityMode;
  onChange: (next: VisibilityMode) => void;
  isUpdating?: boolean;
}) {
  const { showToast } = useToast();
  return (
    <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm font-semibold text-slate-900 dark:text-white">
          Profile Visibility
        </Text>
        {isUpdating && <ActivityIndicator size="small" color="#059669" />}
      </View>
      <View className="flex-row bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        {OPTIONS.map((opt) => {
          const active = value === opt.value;
          const Icon = opt.icon;
          return (
            <TouchableOpacity
              key={opt.value}
              onPress={() => {
                onChange(opt.value);
                showToast(`Visibility set to ${opt.label}`, "info");
              }}
              disabled={isUpdating}
              className={`flex-1 flex-row items-center justify-center py-2 rounded-lg ${
                active ? "bg-white dark:bg-slate-700" : ""
              }`}
            >
              <Icon
                size={14}
                color={active ? "#059669" : "#64748b"}
                strokeWidth={2}
              />
              <Text
                className={`ml-1.5 text-xs font-semibold ${
                  active
                    ? "text-brand-primary"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
