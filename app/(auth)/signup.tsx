import { ThemedButton } from "@/components/button";
import { ThemedGradient } from "@/components/themed-gradient";
import { ThemedInput } from "@/components/themed-input";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getEmailRules, getPasswordRules } from "@/utils/auth-form";
import { createLogger } from "@/utils/logger";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getAuthErrorMessage } from "../../utils/auth-errors";

const PADDING_BOTTOM = 0;
const logger = createLogger("Signup");

const useGradualAnimation = () => {
  const height = useSharedValue(PADDING_BOTTOM);

  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        height.value = Math.max(0, event.height);
      },
    },
    [],
  );

  return { height };
};

const SignUp = () => {
  const tokens = useUiTokens();
  const router = useRouter();
  const { signUp } = useAuth();
  const { showError, showSuccess } = useToast();
  const { height } = useGradualAnimation();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  // Determine if form is in a loading/disabled state
  const isFormDisabled = isSubmitting;

  // Dynamic margin based on error states
  const headerMarginBottom =
    emailError && passwordError
      ? hp("0.25%")
      : emailError || passwordError
      ? hp("2%")
      : hp("3%");

  const fakeView = useAnimatedStyle(() => {
    return {
      height: Math.abs(height.value),
    };
  }, []);

  const handleSignUp = async (data: { email: string; password: string }) => {
    try {
      await signUp(data.email, data.password);
      showSuccess(t("auth.toasts.checkEmail"));
      router.replace("/login");
    } catch (error) {
      const errorMessage = getAuthErrorMessage(
        error,
        t("auth.toasts.signUpFailed"),
        t,
      );
      showError(errorMessage);
      logger.error("Sign up failed", error);
    }
  };

  return (
    <View style={styles.container}>
      <ThemedGradient style={styles.gradient} />
      <ThemedSurface
        bordered={false}
        style={[
          styles.optionsBox,
          {
            paddingHorizontal: tokens.spacing.pageXWide,
            paddingBottom: Math.max(insets.bottom, tokens.spacing.lg),
            borderBottomStartRadius: 0,
            borderBottomEndRadius: 0,
          },
        ]}
      >
        <View style={styles.formContainer}>
          <ThemedText
            type="defaultSemiBold"
            style={[
              styles.header,
              {
                marginTop: hp("3%"),
                marginBottom: headerMarginBottom,
                fontSize: hp("2.5%"),
              },
            ]}
          >
            {t("auth.signUpTitle")}
          </ThemedText>
          <ThemedInput
            control={control}
            name="email"
            backgroundColors={{
              dark: Colors.dark.foreground.secondary,
            }}
            placeholder={t("auth.email")}
            accessibilityLabel={t("auth.emailAddress")}
            testID="signup-email-input"
            rules={getEmailRules(t)}
            setErrorState={setEmailError}
            disabled={isFormDisabled}
          />
          <ThemedInput
            control={control}
            name="password"
            backgroundColors={{
              dark: Colors.dark.foreground.secondary,
            }}
            placeholder={t("auth.password")}
            accessibilityLabel={t("auth.password")}
            testID="signup-password-input"
            secureTextEntry
            rules={getPasswordRules(t)}
            containerStyle={{ marginBottom: hp("0.5%") }}
            setErrorState={setPasswordError}
            disabled={isFormDisabled}
          />
          <ThemedText
            type="littleText"
            underline
            style={{
              alignSelf: "flex-start",
              marginLeft: tokens.spacing.sm,
              marginBottom: hp("1.25%"),
            }}
            onPress={() => !isFormDisabled && router.replace("/login")}
            accessibilityRole="button"
            accessibilityLabel={t("auth.accessibility.alreadyHaveAccount")}
            accessibilityHint={t("auth.accessibility.alreadyHaveAccountHint")}
            testID="signup-go-to-login"
          >
            {t("auth.alreadyHaveAccount")}
          </ThemedText>
          <ThemedButton
            onPress={handleSubmit(handleSignUp)}
            disabled={isFormDisabled}
            variant="brand"
            style={{ width: "50%", marginTop: tokens.spacing.sm }}
            accessibilityLabel={
              isFormDisabled
                ? t("auth.accessibility.signingUp")
                : t("auth.accessibility.signUp")
            }
            accessibilityHint={t("auth.accessibility.signUpHint")}
            testID="signup-submit"
          >
            <ThemedText variant="inverted">
              {isFormDisabled ? t("auth.signingUp") : t("auth.signUp")}
            </ThemedText>
          </ThemedButton>
        </View>
      </ThemedSurface>
      <Animated.View style={fakeView} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    height: "70%",
  },
  optionsBox: {
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  formContainer: {
    width: "75%",
    maxWidth: 360,
    alignItems: "center",
  },
  header: {
    fontFamily: Fonts.semiBold,
  },
});

export default SignUp;
