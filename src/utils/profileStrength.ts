import { SeekerProfile } from "../types/profile";

export interface ProfileStrengthResult {
  score: number;
  nextPrompt: string;
}

export function calculateProfileStrength(
  profile?: Partial<SeekerProfile> | null
): ProfileStrengthResult {
  if (!profile) {
    return {
      score: 0,
      nextPrompt: "Complete your profile to unlock AI job matches.",
    };
  }

  let score = 0;
  const missing: string[] = [];

  if (profile.full_name && profile.location) {
    score += 15;
  } else {
    missing.push("Add your full name and location (+15%)");
  }

  if (profile.bio && profile.bio.trim().length >= 20) {
    score += 15;
  } else {
    missing.push("Write a short professional bio (+15%)");
  }

  if (profile.qualification) {
    score += 15;
  } else {
    missing.push("Add your primary domain or qualification (+15%)");
  }

  if (profile.skills && profile.skills.length >= 3) {
    score += 20;
  } else {
    missing.push("Add at least 3 skills to boost match accuracy (+20%)");
  }

  if (profile.education && profile.education.length > 0) {
    score += 15;
  } else {
    missing.push("Add your university degree or education (+15%)");
  }

  if (profile.experience && profile.experience.length > 0) {
    score += 20;
  } else {
    missing.push("Add work experience or internship history (+20%)");
  }

  return {
    score: Math.min(100, score),
    nextPrompt:
      missing[0] ?? "Your Professional DNA is 100% ready for top employers!",
  };
}
