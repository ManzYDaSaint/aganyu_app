import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { apiFetch } from "../lib/api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
  const tokenData = await Notifications.getExpoPushTokenAsync(
    projectId && projectId !== "your-eas-project-uuid"
      ? { projectId }
      : undefined
  );

  const pushToken = tokenData.data;

  try {
    await apiFetch("/api/notifications/push-subscribe", {
      method: "POST",
      body: JSON.stringify({
        pushToken,
        platform: Platform.OS === "ios" ? "ios" : "android",
      }),
    });
  } catch {
    // Non-fatal if offline; will retry on next app launch
  }

  return pushToken;
}
