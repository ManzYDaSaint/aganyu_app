import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { reportCrash } from "../services/crashReporter";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    void reportCrash(
      error,
      `react_error_boundary:${info.componentStack?.slice(0, 500) ?? ""}`,
      true
    );
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950 px-6">
          <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Something went wrong
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6">
            We&apos;ve sent an automatic report to our team. Please try again.
          </Text>
          <TouchableOpacity
            onPress={this.handleReset}
            className="bg-emerald-600 px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-semibold text-sm">Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}
