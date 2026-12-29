import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  BarChart3,
  Bell,
  Camera,
  ChevronRight,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  MoreHorizontal,
  Settings,
  Share2,
} from "lucide-react-native";
import { useRef, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  Switch,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { CertificateCenter } from "../../src/components/CertificateCenter";
import { EditProfileModal } from "../../src/components/EditProfileModal";
import { ProfileStrengthCard } from "../../src/components/ProfileStrengthCard";
import { ProfileSkeleton } from "../../src/components/Skeleton";
import { VisibilitySwitcher } from "../../src/components/VisibilitySwitcher";
import { useAuth } from "../../src/context/AuthContext";
import {
  usePushAlertPreference,
  useSeekerAnalytics,
  useSubscription,
} from "../../src/hooks/usePremium";
import {
  useSeekerProfile,
  useUpdateSeekerProfile,
  useUploadAvatar,
} from "../../src/hooks/useProfile";
import { VisibilityMode } from "../../src/types/profile";

export default function ProfileScreen() {
  const router = useRouter();
  const { me, signOut } = useAuth();
  const { data: profile, isLoading } = useSeekerProfile();
  const updateProfile = useUpdateSeekerProfile();
  const uploadAvatar = useUploadAvatar();
  const { data: subStatus } = useSubscription();
  const isPremium = Boolean(subStatus?.isPremium);
  const { data: analytics } = useSeekerAnalytics(isPremium);
  const { data: pushEnabled, toggle: togglePush } = usePushAlertPreference();
  const [editVisible, setEditVisible] = useState(false);
  const [moreVisible, setMoreVisible] = useState(false);
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === "dark" ? "#f8fafc" : "#0f172a";

  const handlePickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Photo library access is needed.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      const formData = new FormData();
      formData.append("file", {
        uri: asset.uri,
        name: `avatar-${Date.now()}.jpg`,
        type: asset.mimeType ?? "image/jpeg",
      } as unknown as Blob);
      uploadAvatar.mutate(formData);
    }
  };

  const scrollRef = useRef<any>(null);
  const settingsY = useRef(0);

  const handleVisibilityChange = (next: VisibilityMode) => {
    updateProfile.mutate({ visibility: next });
  };

  const handleShareProfile = async () => {
    const name = profile?.full_name ?? me?.profile?.full_name ?? "Aganyu Seeker";
    const profileUrl = `https://aganyu.com/seekers/${profile?.id ?? me?.id ?? ""}`;
    const details = [
      `${name}${profile?.education_level ? ` — ${profile.education_level}` : ""}`,
      profile?.location ? `📍 ${profile.location}` : null,
      profile?.experience_years ? `💼 ${profile.experience_years} yrs experience` : null,
      profile?.bio ? `\nAbout:\n${profile.bio}` : null,
      profile?.skills?.length ? `\nSkills: ${profile.skills.join(", ")}` : null,
      `\nView full profile: ${profileUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    await Share.share({
      title: `${name} | Aganyu Profile`,
      message: details,
      url: profileUrl,
    });
  };

  const handleMoreOptions = () => {
    setMoreVisible(true);
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
    >
      {/* Profile Header */}
      <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-3xl p-5 mb-4">
        {/* Top Action Bar */}
        <View className="flex-row justify-end items-center gap-2 mb-2">
          <TouchableOpacity
            onPress={handleShareProfile}
            className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          >
            <Share2 size={16} color={iconColor} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleMoreOptions}
            className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          >
            <MoreHorizontal size={16} color={iconColor} />
          </TouchableOpacity>
        </View>

        {/* Centered Avatar */}
        <View className="items-center">
          <TouchableOpacity onPress={handlePickAvatar} className="relative">
            {profile?.avatar_url ? (
              <Image
                source={{ uri: `${profile.avatar_url}?width=160&quality=80` }}
                className="h-24 w-24 rounded-full bg-slate-200 border-2 border-slate-100 dark:border-slate-800"
              />
            ) : (
              <View className="h-24 w-24 rounded-full bg-brand-primary items-center justify-center border-2 border-slate-100 dark:border-slate-800">
                <Text className="text-white text-3xl font-bold">
                  {(
                    profile?.full_name?.trim() ||
                    me?.email?.trim() ||
                    "A"
                  )
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </View>
            )}
            <View className="absolute bottom-0 right-0 bg-slate-900 p-1.5 rounded-full border-2 border-white dark:border-surface-card-dark">
              <Camera size={12} color="#ffffff" />
            </View>
          </TouchableOpacity>

          {/* Centered Name & Bio */}
          <Text className="text-xl font-bold text-slate-900 dark:text-white text-center mt-3">
            {profile?.full_name ?? me?.profile?.full_name ?? "Aganyu Seeker"}
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mt-1 px-4 leading-5">
            {profile?.education?.[0]?.certificate ?? "Add your education qualification"}
          </Text>
          {profile?.location && (
            <View className="flex-row items-center justify-center mt-1">
              <MapPin size={12} color="#64748b" />
              <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                {profile.location}
              </Text>
            </View>
          )}
        </View>

        {/* Stats Row */}
        <View className="flex-row items-center justify-around mt-5 mb-5 px-2">
          <View className="items-center">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              {profile?.skills?.length ?? 0}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Skills
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              {profile?.experience_years ?? 0}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Yrs Exp
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              {analytics?.profileViews ?? 0}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Views
            </Text>
          </View>
        </View>

        {/* Primary Action Row */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            onPress={() => setEditVisible(true)}
            className="flex-1 bg-slate-900 dark:bg-brand-primary rounded-full py-3.5 items-center justify-center"
          >
            <Text className="text-white font-semibold text-sm">
              Edit Profile
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              scrollRef.current?.scrollTo({
                y: settingsY.current,
                animated: true,
              })
            }
            className="h-12 w-12 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 items-center justify-center"
          >
            <Settings size={18} color={iconColor} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Gamified Profile Strength */}
      <ProfileStrengthCard profile={profile} />

      {/* Visibility Switcher */}
      <VisibilitySwitcher
        value={profile?.visibility ?? "PUBLIC"}
        onChange={handleVisibilityChange}
        isUpdating={updateProfile.isPending}
      />

      {/* Skills & Bio */}
      <View className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl p-4 mb-4">
        <Text className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
          About & Skills
        </Text>
        <Text className="text-xs text-slate-600 dark:text-slate-300 leading-5 mb-3">
          {profile?.bio || "No bio added yet. Tap the edit icon to add your bio."}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {(profile?.skills ?? []).map((skill) => (
            <View
              key={skill}
              className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full"
            >
              <Text className="text-xs font-medium text-brand-primary">
                {skill}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Certificate Verification Center */}
      <CertificateCenter />

      {/* Minimalist Settings List */}
      <View
        onLayout={(e) => {
          settingsY.current = e.nativeEvent.layout.y;
        }}
        className="bg-white dark:bg-surface-card-dark border border-surface-border dark:border-surface-border-dark rounded-2xl overflow-hidden mb-4"
      >
        <TouchableOpacity
          onPress={() => setEditVisible(true)}
          className="flex-row items-center justify-between px-4 py-3.5 border-b border-surface-border dark:border-surface-border-dark"
        >
          <View className="flex-row items-center">
            <Edit3 size={18} color="#059669" />
            <Text className="text-sm font-semibold text-slate-900 dark:text-white ml-3">
              Edit Digital DNA
            </Text>
          </View>
          <ChevronRight size={18} color="#94a3b8" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/premium")}
          className="flex-row items-center justify-between px-4 py-3.5 border-b border-surface-border dark:border-surface-border-dark"
        >
          <View className="flex-row items-center">
            <Crown size={18} color="#d97706" />
            <View className="ml-3">
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                Aganyu Premium
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                {isPremium
                  ? "Active • Push & WhatsApp alerts enabled"
                  : "MWK 1,000/mo • Instant Push & WhatsApp alerts"}
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color="#94a3b8" />
        </TouchableOpacity>

        <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-surface-border dark:border-surface-border-dark">
          <View className="flex-row items-center flex-1 mr-3">
            <Bell size={18} color="#059669" />
            <View className="ml-3 flex-1">
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                Instant Push Job Alerts
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                {isPremium
                  ? "Works alongside WhatsApp alerts"
                  : "Premium feature • Tap to upgrade"}
              </Text>
            </View>
          </View>
          {isPremium ? (
            <Switch
              value={Boolean(pushEnabled)}
              onValueChange={(val) => togglePush.mutate(val)}
              trackColor={{ false: "#cbd5e1", true: "#059669" }}
            />
          ) : (
            <TouchableOpacity onPress={() => router.push("/premium")}>
              <Text className="text-xs font-semibold text-brand-primary">
                Upgrade
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="px-4 py-3.5 border-b border-surface-border dark:border-surface-border-dark">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <BarChart3 size={18} color="#059669" />
              <Text className="text-sm font-semibold text-slate-900 dark:text-white ml-3">
                Premium Insights
              </Text>
            </View>
            {!isPremium && (
              <TouchableOpacity onPress={() => router.push("/premium")}>
                <Text className="text-xs font-semibold text-brand-primary">
                  Unlock
                </Text>
              </TouchableOpacity>
            )}
          </View>
          {isPremium && analytics ? (
            <View className="flex-row gap-2 mt-1">
              <View className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2.5">
                <Text className="text-[11px] text-slate-500">Profile Views</Text>
                <Text className="text-base font-bold text-slate-900 dark:text-white">
                  {analytics.profileViews ?? 0}
                </Text>
              </View>
              <View className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2.5">
                <Text className="text-[11px] text-slate-500">Applications</Text>
                <Text className="text-base font-bold text-slate-900 dark:text-white">
                  {analytics.totalApplications ?? 0}
                </Text>
              </View>
              <View className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2.5">
                <Text className="text-[11px] text-slate-500">Response Rate</Text>
                <Text className="text-base font-bold text-slate-900 dark:text-white">
                  {analytics.responseRate ?? 0}%
                </Text>
              </View>
            </View>
          ) : (
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              {isPremium
                ? "Loading your seeker analytics..."
                : "See profile views, application response rates, and match trends."}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={signOut}
          className="flex-row items-center justify-between px-4 py-3.5"
        >
          <View className="flex-row items-center">
            <LogOut size={18} color="#e11d48" />
            <Text className="text-sm font-semibold text-brand-danger ml-3">
              Sign Out
            </Text>
          </View>
          <ChevronRight size={18} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      <EditProfileModal
        visible={editVisible}
        profile={profile}
        onClose={() => setEditVisible(false)}
        isSaving={updateProfile.isPending}
        onSave={async (payload) => {
          await updateProfile.mutateAsync(payload);
        }}
      />

      {/* Modern Bottom Sheet for Profile Options */}
      <Modal
        visible={moreVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMoreVisible(false)}
      >
        <Pressable
          onPress={() => setMoreVisible(false)}
          className="flex-1 bg-black/50 justify-end"
        >
          <Pressable
            onPress={() => {}}
            className="bg-white dark:bg-surface-card-dark rounded-t-3xl px-5 pt-3 pb-8"
          >
            {/* Drag Handle */}
            <View className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 self-center mb-4" />

            <Text className="text-base font-bold text-slate-900 dark:text-white mb-3 px-1">
              Profile Options
            </Text>

            <TouchableOpacity
              onPress={() => {
                setMoreVisible(false);
                handlePickAvatar();
              }}
              className="flex-row items-center py-3.5 px-2 rounded-2xl active:bg-slate-100 dark:active:bg-slate-800"
            >
              <View className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3.5">
                <Camera size={18} color={iconColor} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                  Change Profile Photo
                </Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  Update your avatar from photo library
                </Text>
              </View>
              <ChevronRight size={18} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMoreVisible(false);
                const nextVisibility: VisibilityMode =
                  profile?.visibility === "HIDDEN" ? "PUBLIC" : "HIDDEN";
                handleVisibilityChange(nextVisibility);
              }}
              className="flex-row items-center py-3.5 px-2 rounded-2xl active:bg-slate-100 dark:active:bg-slate-800"
            >
              <View className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3.5">
                {profile?.visibility === "HIDDEN" ? (
                  <Eye size={18} color={iconColor} />
                ) : (
                  <EyeOff size={18} color={iconColor} />
                )}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                  {profile?.visibility === "HIDDEN"
                    ? "Switch to Public"
                    : "Switch to Private"}
                </Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  {profile?.visibility === "HIDDEN"
                    ? "Make your profile visible to employers"
                    : "Hide your profile from public search"}
                </Text>
              </View>
              <ChevronRight size={18} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMoreVisible(false);
                handleShareProfile();
              }}
              className="flex-row items-center py-3.5 px-2 rounded-2xl active:bg-slate-100 dark:active:bg-slate-800"
            >
              <View className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3.5">
                <Share2 size={18} color={iconColor} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                  Share Profile
                </Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  Send your Digital DNA & profile link
                </Text>
              </View>
              <ChevronRight size={18} color="#94a3b8" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMoreVisible(false)}
              className="mt-4 bg-slate-100 dark:bg-slate-800 rounded-full py-3.5 items-center justify-center"
            >
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                Cancel
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
