import { Platform } from "react-native";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://aganyu.com";

export interface CrashReportPayload {
  message: string;
  stack?: string;
  platform: string;
  osVersion: string | number;
  isFatal: boolean;
  context?: string;
  timestamp: string;
}

let isReporting = false;

export async function reportCrash(
  error: unknown,
  context?: string,
  isFatal = false
): Promise<void> {
  const err = error instanceof Error ? error : new Error(String(error));

  const payload: CrashReportPayload = {
    message: err.message || "Unknown error",
    stack: err.stack?.slice(0, 4000),
    platform: Platform.OS,
    osVersion: Platform.Version,
    isFatal,
    context,
    timestamp: new Date().toISOString(),
  };

  if (__DEV__) {
    console.warn("[CrashReporter][DEV]", payload);
    return;
  }

  // Prevent infinite loops if reporting itself throws
  if (isReporting) return;
  isReporting = true;

  try {
    await fetch(`${API_BASE_URL}/api/crash-report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Swallow network errors inside crash reporter
  } finally {
    isReporting = false;
  }
}

export function installGlobalCrashHandler(): void {
  const errorUtils = (globalThis as any).ErrorUtils;
  if (!errorUtils?.getGlobalHandler || !errorUtils?.setGlobalHandler) return;

  const defaultHandler = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
    void reportCrash(error, "global_error_handler", Boolean(isFatal));
    defaultHandler?.(error, isFatal);
  });
}
