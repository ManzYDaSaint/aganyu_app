import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import { supabase } from "../lib/supabase";
import {
  AlertPreferences,
  Application,
  NotificationItem,
  SavedJobItem,
} from "../types/applications";

export function useApplications(seekerId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!seekerId) return;
    const channel = supabase
      .channel(`applications-${seekerId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "applications",
          filter: `seeker_id=eq.${seekerId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["applications"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [seekerId, queryClient]);

  return useQuery({
    queryKey: ["applications"],
    queryFn: () => apiFetch<Application[]>("/api/applications"),
  });
}

export function useSavedJobs() {
  return useQuery({
    queryKey: ["seeker", "saved-jobs"],
    queryFn: async () => {
      try {
        const res = await apiFetch<
          SavedJobItem[] | { savedJobs?: SavedJobItem[]; data?: SavedJobItem[] }
        >("/api/seeker/saved-jobs");
        const list = Array.isArray(res)
          ? res
          : res?.savedJobs ?? res?.data ?? [];
        if (list.length > 0 && list.every((item) => Boolean(item.job))) {
          return list;
        }
      } catch {
        // Fallback to Supabase below
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("saved_jobs")
        .select("*, job:jobs(*, employer:employers(*))")
        .eq("seeker_id", user.id)
        .order("created_at", { ascending: false });
      return ((data ?? []) as SavedJobItem[]).filter((item) => Boolean(item.job));
    },
  });
}

export function useAlertPreferences() {
  return useQuery({
    queryKey: ["seeker", "preferences"],
    queryFn: () => apiFetch<AlertPreferences>("/api/seeker/preferences"),
  });
}

export function useUpdateAlertPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<AlertPreferences>) =>
      apiFetch<{ success: boolean }>("/api/seeker/preferences", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seeker", "preferences"] });
    },
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiFetch<NotificationItem[]>("/api/notifications"),
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { ids?: string[]; all?: boolean }) =>
      apiFetch<{ success: boolean }>("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
