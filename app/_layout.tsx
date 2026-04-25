import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedText } from "@/components/themed-text";
import { Colors } from "@/constants/theme";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { LocalizationProvider } from "@/context/LocalizationContext";
import { RegionPreferencesProvider } from "@/context/RegionPreferencesContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import {
  useBackgroundColor,
  useInfoColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { ToastProvider } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import "@/lib/i18n";
import { loadGeoDatabase } from "@/lib/loadDatabase";
import { createLogger } from "@/utils/logger";
import {
  Nunito_200ExtraLight,
  Nunito_200ExtraLight_Italic,
  Nunito_300Light,
  Nunito_300Light_Italic,
  Nunito_400Regular,
  Nunito_400Regular_Italic,
  Nunito_500Medium,
  Nunito_500Medium_Italic,
  Nunito_600SemiBold,
  Nunito_600SemiBold_Italic,
  Nunito_700Bold,
  Nunito_700Bold_Italic,
  Nunito_800ExtraBold,
  Nunito_800ExtraBold_Italic,
  Nunito_900Black,
  Nunito_900Black_Italic,
} from "@expo-google-fonts/nunito";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Component, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";

const errorBoundaryLogger = createLogger("ErrorBoundary");

// ---------------------------------------------------------------------------
// DatabaseProvider — runs loadGeoDatabase() before mounting SQLiteProvider.
//
// All DB prep (bundle copy, size verify, atomic rename) happens in a useEffect
// so no state updates fire during render (avoids the setState-in-render error
// that occurs when onError/onInit callbacks are called by SQLiteProviderNonSuspense
// during its own render phase).
//
// If the copy fails the thrown error bubbles to ErrorBoundary. On retry the
// component remounts and the useEffect re-runs, re-attempting the copy.
// ---------------------------------------------------------------------------

function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadGeoDatabase()
      .then(() => setReady(true))
      .catch(setError);
  }, []);

  if (error) throw error;

  if (!ready) {
    return (
      <ThemedSafeView style={{ flex: 1 }}>
        <LoadingScreen />
      </ThemedSafeView>
    );
  }

  return (
    <SQLiteProvider databaseName="geodata.db" useSuspense={false}>
      {children}
    </SQLiteProvider>
  );
}

// ---------------------------------------------------------------------------
// Error Boundary — catches unhandled render errors in the subtree so a single
// broken component cannot crash the entire app.
// ---------------------------------------------------------------------------

type ErrorBoundaryState = { hasError: boolean; error: Error | null };

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to a crash reporter in production; using scoped logger for consistency.
    errorBoundaryLogger.error("Caught render error:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorStateView error={this.state.error} onReset={this.handleReset} />
      );
    }

    return this.props.children;
  }
}

/**
 * Functional component to render the error UI using hooks.
 * Inherits theme and tokens from providers.
 */
function ErrorStateView({
  error,
  onReset,
}: {
  error: Error | null;
  onReset: () => void;
}) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor("primary");
  const secondaryColor = useTextColor("secondary");
  const tintColor = useInfoColor("destructive");

  return (
    <View style={[errorStyles.container, { backgroundColor: bgColor }]}>
      <MaterialIcons
        name="error-outline"
        size={hp("8%")}
        color={tintColor}
        style={{ marginBottom: tokens.spacing.lg }}
      />
      <ThemedText
        type="subtitle"
        style={[errorStyles.title, { marginBottom: tokens.spacing.xs }]}
      >
        Something went wrong
      </ThemedText>
      <ThemedText
        variant="secondary"
        style={[
          errorStyles.message,
          {
            color: secondaryColor,
            marginBottom: tokens.spacing.xl,
            paddingHorizontal: tokens.spacing.lg,
          },
        ]}
      >
        {error?.message ?? "An unexpected error occurred."}
      </ThemedText>

      <ThemedButton
        onPress={onReset}
        variant="brand"
        style={{ width: "60%", borderRadius: tokens.radius.pill }}
        accessibilityLabel="Try again"
        accessibilityHint="Attempts to re-render the application"
      >
        <ThemedText
          textColors={{
            light: Colors.light.text.inverted,
          }}
        >
          Try Again
        </ThemedText>
      </ThemedButton>
    </View>
  );
}

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    textAlign: "center",
    marginBottom: 24,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  buttonText: {
    color: "#fff",
  },
});

function RootLayoutNav() {
  const { resolvedTheme } = useTheme();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <ThemedSafeView style={{ flex: 1 }}>
        <LoadingScreen />
      </ThemedSafeView>
    );
  }

  return (
    <NavigationThemeProvider
      value={resolvedTheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <Stack screenOptions={{ headerShown: false }}>
        {/* Public routes - no auth required */}
        <Stack.Protected guard={!user}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ title: "Onboarding" }} />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Protected routes - auth required */}
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(core)" />
        </Stack.Protected>

        {/* Shared routes - always available */}
        <Stack.Screen
          name="confirm-email"
          options={{
            title: "Confirm Email",
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="reset-password"
          options={{
            title: "Reset Password",
            headerShown: false,
          }}
        />
        <Stack.Screen name="legal" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <ThemeProvider>
          <RegionPreferencesProvider>
            <LocalizationProvider>
              <SafeAreaProvider>
                <ErrorBoundary>
                  <DatabaseProvider>
                    <Bootstrap />
                  </DatabaseProvider>
                </ErrorBoundary>
              </SafeAreaProvider>
            </LocalizationProvider>
          </RegionPreferencesProvider>
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

function Bootstrap() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 2,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
    ...MaterialIcons.font,
    ...FontAwesome.font,
    ...FontAwesome6.font,
    Nunito_200ExtraLight,
    Nunito_300Light,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    Nunito_200ExtraLight_Italic,
    Nunito_300Light_Italic,
    Nunito_400Regular_Italic,
    Nunito_500Medium_Italic,
    Nunito_600SemiBold_Italic,
    Nunito_700Bold_Italic,
    Nunito_800ExtraBold_Italic,
    Nunito_900Black_Italic,
  });

  if (!fontsLoaded) {
    return (
      <ThemedSafeView style={{ flex: 1 }}>
        <LoadingScreen />
      </ThemedSafeView>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <RootLayoutNav />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
