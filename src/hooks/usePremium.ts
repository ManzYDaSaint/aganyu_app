import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";

export interface SubscriptionStatus {
  isPremium: boolean;
  subscription?: {
    status: string;
    ends_at?: string;
  };
  preferences?: Record<string, any>;
}

export interface SeekerAnalytics {
  profileViews?: number;
  totalApplications?: number;
  shortlistedCount?: number;
  responseRate?: number;
  avgMatchScore?: number;
}

export function useSubscription() {
  return useQuery({
    queryKey: ["seeker", "subscription"],
    queryFn: async () => {
      try {
        return await apiFetch<SubscriptionStatus>("/api/seeker/subscription");
      } catch {
        return { isPremium: false };
      }
    },
  });
}

export function useSeekerAnalytics(enabled = true) {
  return useQuery({
    queryKey: ["seeker", "analytics"],
    enabled,
    queryFn: async () => {
      try {
        const res = await apiFetch<{ data?: SeekerAnalytics } & SeekerAnalytics>(
          "/api/seeker/analytics"
        );
        return res.data ?? res;
      } catch {
        return null;
      }
    },
  });
}

export function usePushAlertPreference() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["seeker", "job-alerts"],
    queryFn: async () => {
      try {
        const res = await apiFetch<{
          enabled?: boolean;
          push_enabled?: boolean;
          data?: { enabled?: boolean; push_enabled?: boolean };
        }>("/api/seeker/job-alerts");
        const data = res.data ?? res;
        return Boolean(data.push_enabled ?? data.enabled ?? false);
      } catch {
        return false;
      }
    },
  });

  const toggle = useMutation({
    mutationFn: (enabled: boolean) =>
      apiFetch("/api/seeker/job-alerts", {
        method: "POST",
        body: JSON.stringify({ push_enabled: enabled }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seeker", "job-alerts"] });
    },
  });

  return { ...query, toggle };
}
