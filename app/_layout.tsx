import "../global.css";
import { useEffect } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity, Image } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { ToastProvider, useToast } from "../src/context/ToastContext";
import { useSeekerProfile } from "../src/hooks/useProfile";
import { ShieldAlert } from "lucide-react-native";
import { ErrorBoundary } from "../src/components/ErrorBoundary";
import { installGlobalCrashHandler } from "../src/services/crashReporter";

installGlobalCrashHandler();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
});

function RootNavigator() {
  const { session, isLoading, isEmployerBlocked, signOut } = useAuth();
  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
  } = useSeekerProfile(!!session && !isEmployerBlocked);
  const segments = useSegments();
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        const title =
          notification.request.content.title ?? "New notification";
        showToast(title, "info");
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }
    );

    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as
          | { type?: string; targetId?: string }
          | undefined;
        if (data?.type === "job_match" && data.targetId) {
          router.push({ pathname: "/job/[id]", params: { id: data.targetId } });
        } else if (data?.type === "application_update" && data.targetId) {
          router.push({
            pathname: "/application/[id]",
            params: { id: data.targetId },
          });
        } else {
          router.push("/notifications");
        }
      }
    );

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [router, showToast]);

  useEffect(() => {
    if (isLoading || isEmployerBlocked) return;
    if (session && isProfileLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const onOnboardingScreen =
      segments[0] === "(auth)" && segments[1] === "onboarding";

    if (!session) {
      queryClient.clear();
      if (!inAuthGroup) {
        router.replace("/(auth)/login");
      }
    } else {
      import("../src/services/pushNotifications").then(
        ({ registerForPushNotificationsAsync }) => {
          registerForPushNotificationsAsync().catch(() => {});
        }
      );

      import("../src/lib/api").then(({ apiFetch }) => {
        apiFetch("/api/app/heartbeat", { method: "POST" }).catch(() => {});
      });

      if (isProfileError || !profile) {
        if (inAuthGroup) {
          router.replace("/(tabs)");
        }
        return;
      }

      const hasEducationQualification =
        profile.education.some((edu) =>
          Boolean(
            edu.certificate?.trim() ||
              edu.degree?.trim() ||
              (edu as any).qualification?.trim()
          )
        ) || Boolean(profile.education_level?.trim());

      const needsOnboarding =
        !profile.location?.trim() ||
        !hasEducationQualification ||
        profile.skills.length === 0;

      if (needsOnboarding) {
        if (!onOnboardingScreen) {
          router.replace("/(auth)/onboarding");
        }
      } else if (inAuthGroup) {
        router.replace("/(tabs)");
      }
    }
  }, [
    session,
    isLoading,
    isEmployerBlocked,
    isProfileLoading,
    isProfileError,
    profile,
    segments,
    router,
  ]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark">
        <Image
          source={require("../assets/images/logo.png")}
          className="h-16 w-16 mb-4"
          resizeMode="contain"
        />
        <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Aganyu Seeker
        </Text>
        <ActivityIndicator size="small" color="#059669" />
      </View>
    );
  }

  if (isEmployerBlocked) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-light dark:bg-surface-dark px-6">
        <ShieldAlert size={48} color="#e11d48" />
        <Text className="text-xl font-bold text-slate-900 dark:text-white mt-4 text-center">
          Job Seeker Account Required
        </Text>
        <Text className="text-sm text-slate-600 dark:text-slate-300 mt-2 text-center leading-6">
          This mobile app is exclusively for Job Seekers. Please use the Aganyu
          Web Dashboard to manage Employer or Admin accounts.
        </Text>
        <TouchableOpacity
          onPress={signOut}
          className="mt-6 bg-brand-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Sign Out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister: asyncStoragePersister }}
      >
        <ToastProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ToastProvider>
      </PersistQueryClientProvider>
    </ErrorBoundary>
  );
}
