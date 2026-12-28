import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Plus, X, LogOut } from "lucide-react-native";
import { useUpdateSeekerProfile } from "../../src/hooks/useProfile";
import { apiFetch } from "../../src/lib/api";
import { supabase } from "../../src/lib/supabase";
import { EducationItem, ExperienceItem } from "../../src/types/profile";

const SENIORITY = [
  "Intern",
  "Junior",
  "Mid-Level",
  "Senior",
  "Lead",
  "Executive",
];
const EMPLOYMENT = ["Full-time", "Part-time", "Contract", "Freelance"];
const QUALIFICATIONS = [
  "High School",
  "Certificate",
  "Diploma",
  "Bachelor's Degree",
  "Master's Degree",
  "PhD / Doctorate",
  "Professional Certification",
  "Other",
];

export default function OnboardingScreen() {
  const router = useRouter();
  const updateProfile = useUpdateSeekerProfile();
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("+265");
  const [bio, setBio] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      const metaName =
        user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? "";
      if (metaName) {
        setFullName((prev) => (prev ? prev : metaName));
      }
    });
  }, []);

  const [qualification, setQualification] = useState("Bachelor's Degree");
  const [seniority, setSeniority] = useState("Junior");
  const [employment, setEmployment] = useState("Full-time");
  const [salaryExpectation, setSalaryExpectation] = useState("");

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const [education, setEducation] = useState<EducationItem[]>([]);
  const [eduDegree, setEduDegree] = useState("");
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduStartYear, setEduStartYear] = useState("");
  const [eduEndYear, setEduEndYear] = useState("");

  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [expTitle, setExpTitle] = useState("");
  const [expCompany, setExpCompany] = useState("");
  const [expStartDate, setExpStartDate] = useState("");
  const [expEndDate, setExpEndDate] = useState("");
  const [expCurrent, setExpCurrent] = useState(false);
  const [expDescription, setExpDescription] = useState("");

  const addSkill = () => {
    const t = skillInput.trim();
    if (t && !skills.includes(t)) {
      setSkills([...skills, t]);
      setSkillInput("");
    }
  };

  const addEducation = () => {
    if (!eduDegree.trim() || !eduInstitution.trim()) return;
    setEducation([
      ...education,
      {
        degree: eduDegree.trim(),
        institution: eduInstitution.trim(),
        startYear: eduStartYear.trim(),
        endYear: eduEndYear.trim() || undefined,
      },
    ]);
    setEduDegree("");
    setEduInstitution("");
    setEduStartYear("");
    setEduEndYear("");
  };

  const addExperience = () => {
    if (!expTitle.trim() || !expCompany.trim()) return;
    setExperience([
      ...experience,
      {
        title: expTitle.trim(),
        company: expCompany.trim(),
        startDate: expStartDate.trim(),
        endDate: expCurrent ? undefined : expEndDate.trim() || undefined,
        current: expCurrent,
        description: expDescription.trim() || undefined,
      },
    ]);
    setExpTitle("");
    setExpCompany("");
    setExpStartDate("");
    setExpEndDate("");
    setExpCurrent(false);
    setExpDescription("");
  };

  const handleFinish = async () => {
    await updateProfile.mutateAsync({
      full_name: fullName.trim(),
      location: location.trim(),
      phone: phone.trim(),
      bio: bio.trim() || undefined,
      qualification: qualification.trim(),
      seniority_level: seniority,
      employment_type: employment,
      salary_expectation: salaryExpectation.trim() || undefined,
      skills,
      education,
      experience,
      visibility: "PUBLIC",
    });
    await apiFetch("/api/onboarding/complete", { method: "POST" }).catch(
      () => {}
    );
    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 px-6 py-6"
      >
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Step {step} of 5
          </Text>
          <TouchableOpacity
            onPress={async () => {
              await supabase.auth.signOut();
              router.replace("/(auth)/login");
            }}
            activeOpacity={0.7}
            className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark"
          >
            <LogOut size={13} color="#64748b" />
            <Text className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>
        {/* Progress Bar */}
        <View className="flex-row gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((s) => (
            <View
              key={s}
              className={`flex-1 h-1.5 rounded-full ${
                s <= step ? "bg-brand-primary" : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          ))}
        </View>

        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <View>
              <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Let&apos;s get to know you
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Tell employers your name, location, and phone number.
              </Text>
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3.5 text-slate-900 dark:text-white mb-3"
                placeholder="Full Name"
                placeholderTextColor="#94a3b8"
                value={fullName}
                onChangeText={setFullName}
              />
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3.5 text-slate-900 dark:text-white mb-3"
                placeholder="District (e.g. Lilongwe, Blantyre)"
                placeholderTextColor="#94a3b8"
                value={location}
                onChangeText={setLocation}
              />
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3.5 text-slate-900 dark:text-white mb-3"
                placeholder="+265991234567"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3.5 text-slate-900 dark:text-white"
                placeholder="Short bio / summary (optional)"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={bio}
                onChangeText={setBio}
              />
            </View>
          )}

          {step === 2 && (
            <View>
              <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Education
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Select your highest qualification and optionally add your academic history.
              </Text>
              <Text className="text-xs font-semibold text-slate-500 mb-2">
                Highest Qualification
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-6">
                {QUALIFICATIONS.map((qual) => (
                  <TouchableOpacity
                    key={qual}
                    onPress={() => setQualification(qual)}
                    className={`px-3.5 py-2 rounded-full border ${
                      qualification === qual
                        ? "bg-brand-primary border-brand-primary"
                        : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        qualification === qual
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {qual}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-semibold text-slate-500 mb-2">
                Add Education (Optional)
              </Text>
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-2"
                placeholder="Certificate / Degree (e.g. BSc Computer Science)"
                placeholderTextColor="#94a3b8"
                value={eduDegree}
                onChangeText={setEduDegree}
              />
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-2"
                placeholder="Institution (e.g. University of Malawi)"
                placeholderTextColor="#94a3b8"
                value={eduInstitution}
                onChangeText={setEduInstitution}
              />
              <View className="flex-row gap-2 mb-3">
                <TextInput
                  className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                  placeholder="Start Year (e.g. 2019)"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  value={eduStartYear}
                  onChangeText={setEduStartYear}
                />
                <TextInput
                  className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                  placeholder="End Year (or blank)"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  value={eduEndYear}
                  onChangeText={setEduEndYear}
                />
              </View>
              <TouchableOpacity
                onPress={addEducation}
                className="flex-row items-center justify-center bg-slate-200 dark:bg-slate-800 py-2.5 rounded-xl mb-4"
              >
                <Plus size={16} color="#10b981" />
                <Text className="text-slate-800 dark:text-white font-semibold text-xs ml-1.5">
                  Add Education Entry
                </Text>
              </TouchableOpacity>

              {education.map((edu, idx) => (
                <View
                  key={`${edu.degree}-${idx}`}
                  className="flex-row items-center justify-between bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl p-3 mb-2"
                >
                  <View className="flex-1 mr-2">
                    <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                      {edu.degree}
                    </Text>
                    <Text className="text-xs text-slate-500">
                      {edu.institution}
                      {edu.startYear ? ` (${edu.startYear}${edu.endYear ? ` - ${edu.endYear}` : " - Present"})` : ""}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setEducation(education.filter((_, i) => i !== idx))
                    }
                  >
                    <X size={16} color="#64748b" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {step === 3 && (
            <View>
              <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Add your top skills
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Add at least 3 skills to unlock high-accuracy matches.
              </Text>
              <View className="flex-row items-center gap-2 mb-4">
                <TextInput
                  className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                  placeholder="e.g. React Native, Accounting"
                  placeholderTextColor="#94a3b8"
                  value={skillInput}
                  onChangeText={setSkillInput}
                  onSubmitEditing={addSkill}
                />
                <TouchableOpacity
                  onPress={addSkill}
                  className="bg-brand-primary p-3.5 rounded-xl"
                >
                  <Plus size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {skills.map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setSkills(skills.filter((x) => x !== s))}
                    className="flex-row items-center bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full"
                  >
                    <Text className="text-xs font-medium text-brand-primary dark:text-brand-primary-dark mr-1">
                      {s}
                    </Text>
                    <X size={12} color="#10b981" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 4 && (
            <View>
              <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Work Experience
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Optionally add your past or current roles to strengthen your matches.
              </Text>
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-2"
                placeholder="Job Title / Role (e.g. Software Developer)"
                placeholderTextColor="#94a3b8"
                value={expTitle}
                onChangeText={setExpTitle}
              />
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-2"
                placeholder="Company / Organization"
                placeholderTextColor="#94a3b8"
                value={expCompany}
                onChangeText={setExpCompany}
              />
              <View className="flex-row gap-2 mb-2">
                <TextInput
                  className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                  placeholder="Start (e.g. 2022-01)"
                  placeholderTextColor="#94a3b8"
                  value={expStartDate}
                  onChangeText={setExpStartDate}
                />
                {!expCurrent && (
                  <TextInput
                    className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                    placeholder="End (e.g. 2024-06)"
                    placeholderTextColor="#94a3b8"
                    value={expEndDate}
                    onChangeText={setExpEndDate}
                  />
                )}
              </View>
              <TouchableOpacity
                onPress={() => setExpCurrent(!expCurrent)}
                className="flex-row items-center mb-2"
              >
                <View
                  className={`w-4 h-4 rounded border mr-2 items-center justify-center ${
                    expCurrent
                      ? "bg-brand-primary border-brand-primary"
                      : "border-slate-400"
                  }`}
                />
                <Text className="text-xs text-slate-600 dark:text-slate-300">
                  I currently work here
                </Text>
              </TouchableOpacity>
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
                placeholder="Brief description (optional)"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={2}
                textAlignVertical="top"
                value={expDescription}
                onChangeText={setExpDescription}
              />
              <TouchableOpacity
                onPress={addExperience}
                className="flex-row items-center justify-center bg-slate-200 dark:bg-slate-800 py-2.5 rounded-xl mb-4"
              >
                <Plus size={16} color="#10b981" />
                <Text className="text-slate-800 dark:text-white font-semibold text-xs ml-1.5">
                  Add Experience Entry
                </Text>
              </TouchableOpacity>

              {experience.map((exp, idx) => (
                <View
                  key={`${exp.title}-${idx}`}
                  className="flex-row items-center justify-between bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl p-3 mb-2"
                >
                  <View className="flex-1 mr-2">
                    <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                      {exp.title}
                    </Text>
                    <Text className="text-xs text-slate-500">
                      {exp.company}
                      {exp.startDate ? ` (${exp.startDate} - ${exp.current ? "Present" : exp.endDate || ""})` : ""}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setExperience(experience.filter((_, i) => i !== idx))
                    }
                  >
                    <X size={16} color="#64748b" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {step === 5 && (
            <View>
              <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Career Preferences
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                This powers your AI job match score.
              </Text>
              <Text className="text-xs font-semibold text-slate-500 mb-2">
                Seniority Level
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {SENIORITY.map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => setSeniority(lvl)}
                    className={`px-3.5 py-2 rounded-full border ${
                      seniority === lvl
                        ? "bg-brand-primary border-brand-primary"
                        : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        seniority === lvl
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text className="text-xs font-semibold text-slate-500 mb-2">
                Employment Type
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {EMPLOYMENT.map((emp) => (
                  <TouchableOpacity
                    key={emp}
                    onPress={() => setEmployment(emp)}
                    className={`px-3.5 py-2 rounded-full border ${
                      employment === emp
                        ? "bg-brand-primary border-brand-primary"
                        : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        employment === emp
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {emp}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text className="text-xs font-semibold text-slate-500 mb-2">
                Expected Monthly Salary (MWK, optional)
              </Text>
              <TextInput
                className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3.5 text-slate-900 dark:text-white"
                placeholder="e.g. 500000"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={salaryExpectation}
                onChangeText={setSalaryExpectation}
              />
            </View>
          )}
        </ScrollView>

        {/* Sticky Bottom CTA */}
        <View className="flex-row gap-3 pt-4">
          {step > 1 && (
            <TouchableOpacity
              onPress={() => setStep(step - 1)}
              className="flex-1 bg-slate-200 dark:bg-slate-800 py-3.5 rounded-full items-center"
            >
              <Text className="text-slate-800 dark:text-white font-semibold">
                Back
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => (step < 5 ? setStep(step + 1) : handleFinish())}
            disabled={updateProfile.isPending}
            className="flex-1 bg-brand-primary py-3.5 rounded-full items-center"
          >
            {updateProfile.isPending ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold">
                {step < 5 ? "Continue" : "Finish Setup"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
