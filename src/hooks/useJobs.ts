import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../context/ToastContext";
import { apiFetch } from "../lib/api";
import { supabase } from "../lib/supabase";
import { Job, JobRecommendation, Opportunity } from "../types/jobs";

export function useJobRecommendations(limit = 10) {
  return useQuery({
    queryKey: ["jobs", "recommendations", limit],
    queryFn: async () => {
      const res = await apiFetch<{
        success?: boolean;
        data?: any[];
        recommendations?: any[];
      }>(`/api/recommendations/jobs?limit=${limit}`);
      const raw = res.data ?? res.recommendations ?? [];
      const recommendations: JobRecommendation[] = raw
        .filter(Boolean)
        .map((item) =>
          item.job
            ? {
                job: item.job as Job,
                matchScore: item.matchScore ?? item.job.matchScore ?? 0,
              }
            : {
                job: item as Job,
                matchScore:
                  item.matchScore ??
                  item.match_score ??
                  item.hard_match_score ??
                  (typeof item.similarity === "number"
                    ? Math.round(item.similarity * 100)
                    : 0),
              }
        )
        .filter((r) => Boolean(r.job?.id));
      return { recommendations };
    },
  });
}

export function useSeekerJobs(params: {
  page?: number;
  limit?: number;
  location?: string;
  query?: string;
  workMode?: string;
  type?: string;
}) {
  const queryParams = new URLSearchParams();
  queryParams.set("page", String(params.page ?? 1));
  queryParams.set("limit", String(params.limit ?? 20));
  if (params.location && params.location !== "All") queryParams.set("location", params.location);
  if (params.query) queryParams.set("query", params.query);
  if (params.workMode && params.workMode !== "All") queryParams.set("workMode", params.workMode);
  if (params.type && params.type !== "All") queryParams.set("type", params.type);

  return useQuery({
    queryKey: ["jobs", "list", params],
    queryFn: async () => {
      try {
        return await apiFetch<{ jobs: Job[]; total: number; page: number }>(
          `/api/seeker/jobs?${queryParams.toString()}`
        );
      } catch {
        const { data } = await supabase
          .from("jobs")
          .select("*, employer:employers(*)")
          .order("created_at", { ascending: false })
          .limit(params.limit ?? 20);
        const jobs = (data ?? []) as Job[];
        return { jobs, total: jobs.length, page: 1 };
      }
    },
  });
}

export function useOpportunities(params: {
  page?: number;
  limit?: number;
  type?: string;
}) {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 20));
  if (params.type) query.set("type", params.type);

  return useQuery({
    queryKey: ["opportunities", params],
    queryFn: async () => {
      try {
        return await apiFetch<{ opportunities: Opportunity[]; total: number }>(
          `/api/opportunities?${query.toString()}`
        );
      } catch {
        let q = supabase
          .from("opportunities")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(params.limit ?? 20);
        if (params.type) q = q.eq("type", params.type);
        const { data } = await q;
        const opportunities = (data ?? []) as Opportunity[];
        return { opportunities, total: opportunities.length };
      }
    },
  });
}

export function useInfiniteSeekerJobs(params: {
  limit?: number;
  location?: string;
  query?: string;
  workMode?: string;
  type?: string;
} = {}) {
  const limit = params.limit ?? 15;
  return useInfiniteQuery({
    queryKey: ["jobs", "infinite", params],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const queryParams = new URLSearchParams();
      queryParams.set("page", String(pageParam));
      queryParams.set("limit", String(limit));
      if (params.location && params.location !== "All") queryParams.set("location", params.location);
      if (params.query) queryParams.set("query", params.query);
      if (params.workMode && params.workMode !== "All") queryParams.set("workMode", params.workMode);
      if (params.type && params.type !== "All") queryParams.set("type", params.type);

      try {
        return await apiFetch<{ jobs: Job[]; total: number; page: number }>(
          `/api/seeker/jobs?${queryParams.toString()}`
        );
      } catch {
        const from = (pageParam - 1) * limit;
        const to = from + limit - 1;
        let q = supabase
          .from("jobs")
          .select("*, employer:employers(*)", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(from, to);
        const sanitize = (v: string) => v.replace(/[,().%*\\]/g, " ").trim();
        if (params.query) {
          const safeQuery = sanitize(params.query);
          if (safeQuery) {
            q = q.or(
              `title.ilike.%${safeQuery}%,location.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`
            );
          }
        }
        if (params.location && params.location !== "All") {
          const safeLocation = sanitize(params.location);
          if (safeLocation) {
            q = q.ilike("location", `%${safeLocation}%`);
          }
        }
        if (params.workMode && params.workMode !== "All") {
          q = q.ilike("work_mode", `%${params.workMode}%`);
        }
        if (params.type && params.type !== "All") {
          q = q.ilike("type", `%${params.type}%`);
        }
        const { data, count } = await q;
        const jobs = (data ?? []) as Job[];
        return { jobs, total: count ?? jobs.length, page: pageParam };
      }
    },
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * limit;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });
}

export function useInfiniteOpportunities(type?: string, limit = 15) {
  return useInfiniteQuery({
    queryKey: ["opportunities", "infinite", type, limit],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const typeParam = type ? `&type=${type}` : "";
      try {
        return await apiFetch<{ opportunities: Opportunity[]; total: number }>(
          `/api/opportunities?page=${pageParam}&limit=${limit}${typeParam}`
        );
      } catch {
        const from = (pageParam - 1) * limit;
        const to = from + limit - 1;
        let q = supabase
          .from("opportunities")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(from, to);
        if (type) q = q.eq("type", type);
        const { data, count } = await q;
        const opportunities = (data ?? []) as Opportunity[];
        return { opportunities, total: count ?? opportunities.length, page: pageParam };
      }
    },
    getNextPageParam: (lastPage: any) => {
      const page = lastPage.page ?? 1;
      const loaded = page * limit;
      return loaded < lastPage.total ? page + 1 : undefined;
    },
  });
}

export function useToggleSaveJob() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  return useMutation({
    mutationFn: async ({ jobId, isSaved }: { jobId: string; isSaved: boolean }) => {
      try {
        return await apiFetch<{ success: boolean }>("/api/seeker/saved-jobs", {
          method: isSaved ? "DELETE" : "POST",
          body: JSON.stringify({ jobId }),
        });
      } catch {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");
        if (isSaved) {
          const { error } = await supabase
            .from("saved_jobs")
            .delete()
            .eq("seeker_id", user.id)
            .eq("job_id", jobId);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("saved_jobs")
            .insert({ seeker_id: user.id, job_id: jobId });
          if (error) throw error;
        }
        return { success: true };
      }
    },
    onMutate: async ({ jobId, isSaved }) => {
      const nextSaved = !isSaved;
      showToast(nextSaved ? "Job saved" : "Removed from saved", "info");
      queryClient.setQueriesData({ queryKey: ["jobs"] }, (old: any) => {
        if (!old) return old;
        if (Array.isArray(old.jobs)) {
          return {
            ...old,
            jobs: old.jobs.map((j: Job) =>
              j.id === jobId ? { ...j, is_saved: nextSaved } : j
            ),
          };
        }
        if (Array.isArray(old.pages)) {
          return {
            ...old,
            pages: old.pages.map((p: any) => ({
              ...p,
              jobs: p.jobs.map((j: Job) =>
                j.id === jobId ? { ...j, is_saved: nextSaved } : j
              ),
            })),
          };
        }
        if (Array.isArray(old.recommendations)) {
          return {
            ...old,
            recommendations: old.recommendations.map((r: JobRecommendation) =>
              r.job.id === jobId
                ? { ...r, job: { ...r.job, is_saved: nextSaved } }
                : r
            ),
          };
        }
        return old;
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["seeker", "saved-jobs"] });
    },
  });
}

export function useApplyJob() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  return useMutation({
    mutationFn: (payload: {
      jobId: string;
      coverNote?: string;
      screeningAnswers?: Record<string, unknown>;
    }) =>
      apiFetch<{ id: string; status: string; created_at: string }>(
        "/api/applications",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      showToast("Application submitted", "success");
    },
  });
}
