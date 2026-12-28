import { useEffect, useRef } from "react";
import { Animated, View, ViewStyle } from "react-native";

interface SkeletonProps {
  className?: string;
  style?: ViewStyle;
}

export function Skeleton({ className = "", style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ opacity }, style]}
      className={`bg-slate-200 rounded-lg ${className}`}
    />
  );
}

export function CardSkeleton() {
  return (
    <View className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <Skeleton className="w-10 h-10 rounded-xl mr-3" />
          <View className="flex-1">
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-3 w-1/2" />
          </View>
        </View>
        <Skeleton className="w-14 h-6 rounded-full" />
      </View>
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-2/3 mb-3" />
      <View className="flex-row gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </View>
    </View>
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View className="px-4 pt-2">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </View>
  );
}

export function DetailSkeleton() {
  return (
    <View className="flex-1 bg-slate-50 p-4">
      <View className="bg-white rounded-2xl p-5 mb-4 border border-slate-100">
        <View className="flex-row items-center mb-4">
          <Skeleton className="w-14 h-14 rounded-2xl mr-4" />
          <View className="flex-1">
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </View>
        </View>
        <View className="flex-row gap-2 mb-4">
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </View>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-4/5" />
      </View>
      <View className="bg-white rounded-2xl p-5 border border-slate-100">
        <Skeleton className="h-5 w-1/3 mb-3" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </View>
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View className="flex-1 bg-slate-50 p-4">
      <View className="bg-white rounded-2xl p-5 mb-4 items-center border border-slate-100">
        <Skeleton className="w-20 h-20 rounded-full mb-3" />
        <Skeleton className="h-5 w-40 mb-2" />
        <Skeleton className="h-4 w-28 mb-4" />
        <View className="flex-row gap-3 w-full justify-center">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </View>
      </View>
      <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-100">
        <Skeleton className="h-4 w-1/3 mb-3" />
        <Skeleton className="h-10 w-full rounded-xl mb-2" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </View>
    </View>
  );
}
