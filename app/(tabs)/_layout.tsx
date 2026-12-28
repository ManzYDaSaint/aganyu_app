import { ColorValue, TouchableOpacity, View, useColorScheme } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Home,
  Compass,
  GraduationCap,
  Bookmark,
  User,
} from "lucide-react-native";

export default function TabLayout() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const isThreeButtonNav = insets.bottom >= 36;

  const renderTabIcon = (
    IconComponent: typeof Home,
    color: ColorValue,
    size: number,
    focused: boolean
  ) => (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        width: 40,
        height: 40,
      }}
    >
      <IconComponent size={size} color={color} strokeWidth={focused ? 2.2 : 1.75} />
      <View
        style={{
          width: 5,
          height: 5,
          borderRadius: 2.5,
          marginTop: 2,
          backgroundColor: focused
            ? isDark
              ? "#10b981"
              : "#059669"
            : "transparent",
        }}
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#0f172a" : "#f8fafc" }}>
      <Tabs
        safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        sceneStyle: {
          backgroundColor: isDark ? "#0f172a" : "#f8fafc",
          paddingBottom: isThreeButtonNav ? 80 + insets.bottom : 96,
        },
        tabBarActiveTintColor: isDark ? "#10b981" : "#059669",
        tabBarInactiveTintColor: isDark ? "#94a3b8" : "#64748b",
        tabBarShowLabel: false,
        tabBarItemStyle: {
          height: 60,
          justifyContent: "center",
          alignItems: "center",
          paddingVertical: 0,
        },
        tabBarIconStyle: {
          marginTop: 10,
          marginBottom: 0,
        },
        tabBarStyle: {
          position: "absolute",
          bottom: isThreeButtonNav ? insets.bottom + 8 : 16,
          left: 16,
          right: 16,
          height: 55,
          borderRadius: 0,
          backgroundColor: isDark
            ? "rgba(30, 41, 59, 0.94)"
            : "rgba(255, 255, 255, 0.94)",
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: isDark ? "#334155" : "#e2e8f0",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.35 : 0.1,
          shadowRadius: 12,
          elevation: 8,
          paddingBottom: 0,
          paddingTop: 0,
        },
        headerStyle: {
          backgroundColor: isDark ? "#0f172a" : "#ffffff",
        },
        headerTintColor: isDark ? "#ffffff" : "#0f172a",
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, size, focused }) =>
            renderTabIcon(Compass, color, size, focused),
        }}
      />
      <Tabs.Screen
        name="opportunities"
        options={{
          title: "Scholarships",
          tabBarIcon: ({ color, size, focused }) =>
            renderTabIcon(GraduationCap, color, size, focused),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 65,
                height: 65,
                borderRadius: 50,
                marginTop: -20,
                backgroundColor: focused
                  ? isDark
                    ? "#10b981"
                    : "#059669"
                  : isDark
                  ? "#1e293b"
                  : "#0f172a",
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25,
                shadowRadius: 6,
                elevation: 8,
                borderWidth: 3,
                borderColor: isDark ? "#0f172a" : "#ffffff",
              }}
            >
              <Home size={32} color="#ffffff" strokeWidth={2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved & Apps",
          tabBarIcon: ({ color, size, focused }) =>
            renderTabIcon(Bookmark, color, size, focused),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) =>
            renderTabIcon(User, color, size, focused),
        }}
      />
      <Tabs.Screen
        name="applications"
        options={{
          href: null,
        }}
      />
      </Tabs>
    </View>
  );
}
