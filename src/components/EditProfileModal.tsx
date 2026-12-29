import { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Plus } from "lucide-react-native";
import {
  EducationItem,
  ExperienceItem,
  SeekerProfile,
} from "../types/profile";
import { useToast } from "../context/ToastContext";

const SENIORITY_LEVELS = ["Entry", "Junior", "Mid", "Senior", "Executive"];
const EMPLOYMENT_TYPES = ["Full-Time", "Part-Time", "Contract", "Internship"];

export function EditProfileModal({
  visible,
  profile,
  onClose,
  onSave,
  isSaving,
}: {
  visible: boolean;
  profile?: Partial<SeekerProfile> | null;
  onClose: () => void;
  onSave: (payload: Partial<SeekerProfile>) => Promise<void>;
  isSaving?: boolean;
}) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [salaryExpectation, setSalaryExpectation] = useState("");
  const [seniorityLevel, setSeniorityLevel] = useState("Entry");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [bio, setBio] = useState("");

  // Education
  const [eduDegree, setEduDegree] = useState("");
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduStart, setEduStart] = useState("");
  const [eduEnd, setEduEnd] = useState("");

  // Experience
  const [expRole, setExpRole] = useState("");
  const [expCompany, setExpCompany] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");

  // Skills
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? "");
      setLocation(profile.location ?? "");
      setPhone(profile.phone ?? "");
      setSalaryExpectation(profile.salary_expectation ?? "");
      setSeniorityLevel(profile.seniority_level ?? "Entry");
      setEmploymentType(profile.employment_type ?? "Full-Time");
      setBio(profile.bio ?? "");
      setSkills(profile.skills ?? []);

      const firstEdu = profile.education?.[0];
      setEduDegree(firstEdu?.certificate ?? firstEdu?.degree ?? "");
      setEduInstitution(firstEdu?.institution ?? "");
      setEduStart(firstEdu?.startDate ?? firstEdu?.startYear ?? "");
      setEduEnd(firstEdu?.endDate ?? firstEdu?.endYear ?? "");

      const firstExp = profile.experience?.[0];
      setExpRole(firstExp?.title ?? "");
      setExpCompany(firstExp?.company ?? "");
      setExpStart(firstExp?.startDate ?? "");
      setExpEnd(firstExp?.endDate ?? "");
    }
  }, [profile, visible]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleSave = async () => {
    const education: EducationItem[] = eduDegree.trim()
      ? [
          {
            certificate: eduDegree.trim(),
            degree: eduDegree.trim(),
            institution: eduInstitution.trim(),
            startDate: eduStart.trim() || undefined,
            endDate: eduEnd.trim() || undefined,
            startYear: eduStart.trim(),
            endYear: eduEnd.trim() || undefined,
          },
        ]
      : [];

    const experience: ExperienceItem[] = expRole.trim()
      ? [
          {
            title: expRole.trim(),
            company: expCompany.trim(),
            startDate: expStart.trim(),
            endDate: expEnd.trim() || undefined,
          },
        ]
      : [];

    await onSave({
      full_name: fullName.trim(),
      location: location.trim(),
      phone: phone.trim(),
      salary_expectation: salaryExpectation.trim(),
      seniority_level: seniorityLevel,
      employment_type: employmentType,
      education_level: profile?.education_level,
      bio: bio.trim(),
      education,
      experience,
      skills,
    });
    showToast("Profile updated", "success");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-card-dark">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">
              Edit Digital DNA
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={22} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 px-5 pt-4"
            contentContainerStyle={{ paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Basic Information */}
            <Text className="text-sm font-bold text-brand-primary dark:text-brand-primary-dark mb-3">
              Basic Information
            </Text>

            <Text className="text-xs font-semibold text-slate-500 mb-1">
              Full Name
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Kondwani Banda"
              placeholderTextColor="#94a3b8"
            />

            <Text className="text-xs font-semibold text-slate-500 mb-1">
              Location (District / City)
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Lilongwe, Malawi"
              placeholderTextColor="#94a3b8"
            />

            <Text className="text-xs font-semibold text-slate-500 mb-1">
              Phone Number
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="e.g. +265991234567"
              placeholderTextColor="#94a3b8"
            />

            <Text className="text-xs font-semibold text-slate-500 mb-1">
              Salary Expectation (MWK / Month)
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={salaryExpectation}
              onChangeText={setSalaryExpectation}
              keyboardType="numeric"
              placeholder="e.g. 450000"
              placeholderTextColor="#94a3b8"
            />

            <Text className="text-xs font-semibold text-slate-500 mb-1.5">
              Seniority Level
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-3">
              {SENIORITY_LEVELS.map((lvl) => {
                const active = seniorityLevel === lvl;
                return (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => setSeniorityLevel(lvl)}
                    className={`px-3 py-1.5 rounded-full border ${
                      active
                        ? "bg-brand-primary border-brand-primary"
                        : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        active
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="text-xs font-semibold text-slate-500 mb-1.5">
              Employment Type
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-3">
              {EMPLOYMENT_TYPES.map((type) => {
                const active = employmentType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setEmploymentType(type)}
                    className={`px-3 py-1.5 rounded-full border ${
                      active
                        ? "bg-brand-primary border-brand-primary"
                        : "bg-white dark:bg-surface-card-dark border-surface-border dark:border-surface-border-dark"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        active
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="text-xs font-semibold text-slate-500 mb-1">
              Professional Summary
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-5"
              value={bio}
              onChangeText={setBio}
              placeholder="Summarize your career goals and strengths..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            {/* Education */}
            <Text className="text-sm font-bold text-brand-primary dark:text-brand-primary-dark mb-3">
              Education
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={eduDegree}
              onChangeText={setEduDegree}
              placeholder="Education Qualification (e.g. BSc Computer Science)"
              placeholderTextColor="#94a3b8"
            />
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={eduInstitution}
              onChangeText={setEduInstitution}
              placeholder="Institution (e.g. UNIMA / MUBAS)"
              placeholderTextColor="#94a3b8"
            />
            <View className="flex-row gap-3 mb-5">
              <TextInput
                className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                value={eduStart}
                onChangeText={setEduStart}
                placeholder="Start Year (2020)"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
              />
              <TextInput
                className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                value={eduEnd}
                onChangeText={setEduEnd}
                placeholder="End Year (2024)"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
              />
            </View>

            {/* Experience */}
            <Text className="text-sm font-bold text-brand-primary dark:text-brand-primary-dark mb-3">
              Experience
            </Text>
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={expRole}
              onChangeText={setExpRole}
              placeholder="Job Role (e.g. Software Developer)"
              placeholderTextColor="#94a3b8"
            />
            <TextInput
              className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-3"
              value={expCompany}
              onChangeText={setExpCompany}
              placeholder="Company / Organisation"
              placeholderTextColor="#94a3b8"
            />
            <View className="flex-row gap-3 mb-5">
              <TextInput
                className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                value={expStart}
                onChangeText={setExpStart}
                placeholder="Start Date (Jan 2023)"
                placeholderTextColor="#94a3b8"
              />
              <TextInput
                className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-3 text-slate-900 dark:text-white"
                value={expEnd}
                onChangeText={setExpEnd}
                placeholder="End Date (Present)"
                placeholderTextColor="#94a3b8"
              />
            </View>

            {/* Skills */}
            <Text className="text-sm font-bold text-brand-primary dark:text-brand-primary-dark mb-3">
              Skills
            </Text>
            <View className="flex-row items-center gap-2 mb-3">
              <TextInput
                className="flex-1 bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-xl px-4 py-2.5 text-slate-900 dark:text-white"
                value={skillInput}
                onChangeText={setSkillInput}
                placeholder="Add a skill (e.g. React Native)"
                placeholderTextColor="#94a3b8"
                onSubmitEditing={addSkill}
              />
              <TouchableOpacity
                onPress={addSkill}
                className="bg-brand-primary p-3 rounded-xl"
              >
                <Plus size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap gap-2 mb-4">
              {skills.map((skill) => (
                <TouchableOpacity
                  key={skill}
                  onPress={() => removeSkill(skill)}
                  className="flex-row items-center bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full"
                >
                  <Text className="text-xs font-medium text-brand-primary dark:text-brand-primary-dark mr-1">
                    {skill}
                  </Text>
                  <X size={12} color="#10b981" />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Footer */}
          <View className="px-5 py-3 border-t border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-card-dark">
            <TouchableOpacity
              onPress={handleSave}
              disabled={isSaving}
              className="bg-brand-primary py-3.5 rounded-xl items-center"
            >
              {isSaving ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-white font-semibold text-base">
                  Save Changes
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
