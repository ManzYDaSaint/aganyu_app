import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import { supabase } from "../lib/supabase";
import { SeekerCertificate, SeekerProfile } from "../types/profile";

export const PROFILE_QUERY_KEY = ["seeker", "profile"] as const;
export const CERTIFICATES_QUERY_KEY = ["seeker", "certificates"] as const;

function normalizeProfile(raw: Record<string, any>): SeekerProfile {
  return {
    ...raw,
    full_name: raw.full_name ?? raw.fullName ?? raw.name ?? "",
    phone: raw.phone ?? raw.phone_number ?? raw.phoneNumber ?? "",
    location: raw.location ?? raw.city ?? "",
    salary_expectation:
      raw.salary_expectation ?? raw.salaryExpectation ?? raw.expected_salary ?? "",
    seniority_level: raw.seniority_level ?? raw.seniorityLevel ?? "",
    employment_type: raw.employment_type ?? raw.employmentType ?? "",
    bio: raw.bio ?? raw.summary ?? raw.professional_summary ?? "",
    education_level:
      raw.education_level ?? raw.educationLevel ?? raw.qualification ?? raw.domain ?? "",
    avatar_url: raw.avatar_url ?? raw.avatarUrl ?? undefined,
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    experience: Array.isArray(raw.experience) ? raw.experience : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    visibility: raw.visibility ?? raw.profileVisibility ?? "PUBLIC",
  };
} 

export function useSeekerProfile(enabled = true) {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    enabled,
    queryFn: async () => {
      let apiData: Record<string, any> = {};
      let apiOk = false;
      try {
        const res = await apiFetch<Record<string, any>>("/api/profile");
        apiData = res?.profile ?? res?.seeker ?? res ?? {};
        apiOk = true;
      } catch {
        // Fallback handled below
      }

      const normalized = normalizeProfile(apiData);
      const hasEducation =
        normalized.education.some((edu) =>
          Boolean(
            edu.certificate?.trim() ||
              edu.degree?.trim() ||
              (edu as any).qualification?.trim()
          )
        ) || Boolean(normalized.education_level?.trim());

      if (
        normalized.full_name &&
        normalized.bio &&
        normalized.location?.trim() &&
        hasEducation &&
        normalized.skills.length > 0
      ) {
        return normalized;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (!apiOk) throw new Error("Failed to load profile");
        return normalized;
      }

      const { data: sbRow } = await supabase
        .from("job_seekers")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!apiOk && !sbRow) {
        throw new Error("Failed to load profile");
      }

      const cleanedApiData: Record<string, any> = {};
      for (const [k, v] of Object.entries(apiData)) {
        if (v === null || v === undefined) continue;
        if (typeof v === "string" && v.trim() === "") continue;
        if (Array.isArray(v) && v.length === 0) continue;
        cleanedApiData[k] = v;
      }

      return normalizeProfile({ ...(sbRow ?? {}), ...cleanedApiData });
    },
  });
}

export function useUpdateSeekerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<SeekerProfile>) => {
      const apiPayload = {
        ...payload,
        seniorityLevel: payload.seniority_level || undefined,
        employmentType: payload.employment_type || undefined,
        salaryExpectation: payload.salary_expectation
          ? parseInt(String(payload.salary_expectation), 10) || undefined
          : undefined,
        profileVisibility: payload.visibility || undefined,
      };
      return await apiFetch<SeekerProfile>("/api/profile", {
        method: "PUT",
        body: JSON.stringify(apiPayload),
      });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
    },
  });
}

export function useSeekerCertificates() {
  return useQuery({
    queryKey: CERTIFICATES_QUERY_KEY,
    queryFn: () => apiFetch<SeekerCertificate[]>("/api/profile/certificates"),
  });
}

export function useUploadCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiFetch<SeekerCertificate>("/api/profile/certificates", {
        method: "POST",
        body: formData,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CERTIFICATES_QUERY_KEY });
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiFetch<{ avatarUrl: string }>("/api/profile/avatar", {
        method: "POST",
        body: formData,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useParseCv() {
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiFetch<{ extractedSkills: string[]; summary: string }>(
        "/api/seeker/cv-parse",
        {
          method: "POST",
          body: formData,
        }
      ),
  });
}
