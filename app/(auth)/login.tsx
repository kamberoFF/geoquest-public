import { ThemedButton } from "@/components/button";
import { EmailActionsModal } from "@/components/modals/email-actions-modal";
import { ThemedGradient } from "@/components/themed-gradient";
import { ThemedInput } from "@/components/themed-input";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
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
import {
    getEmailRules,
    getPasswordRules,
    normalizeEmailForAuth,
    normalizePasswordForAuth,
} from "../../utils/auth-form";

const PADDING_BOTTOM = 0;
const logger = createLogger("Login");

type LoginFormValues = {
  email: string;
  password: string;
};

const useGradualAnimation = () => {
  const height = useSharedValue(PADDING_BOTTOM);

  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        height.value = Math.max(PADDING_BOTTOM, event.height);
      },
    },
    [],
  );

  return { height };
};

const Login = () => {
  const tokens = useUiTokens();
  const router = useRouter();
  const { signIn, sendPasswordResetEmail, resendVerificationEmail } = useAuth();
  const { showError, showSuccess } = useToast();
  const { height } = useGradualAnimation();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    getValues,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [showEmailActionsModal, setShowEmailActionsModal] = useState(false);
  const [emailModalInitialValue, setEmailModalInitialValue] = useState("");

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

  const handleLogin = async ({ email, password }: LoginFormValues) => {
    try {
      await signIn(
        normalizeEmailForAuth(email),
        normalizePasswordForAuth(password),
      );
      showSuccess(t("auth.toasts.welcomeBack"));
      router.replace("/map");
    } catch (error) {
      const errorMessage = getAuthErrorMessage(
        error,
        t("auth.toasts.loginFailed"),
        t,
      );
      showError(errorMessage);
      logger.error("Login failed", error);
    }
  };

  const handleResendPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(normalizeEmailForAuth(email));
      showSuccess(t("auth.toasts.passwordResetSent"));
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        t("auth.toasts.requestFailed"),
        t,
      );
      showError(message);
      throw new Error(message);
    }
  };

  const handleResendEmail = async (email: string) => {
    try {
      await resendVerificationEmail(normalizeEmailForAuth(email));
      showSuccess(t("auth.toasts.verificationSent"));
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        t("auth.toasts.requestFailed"),
        t,
      );
      showError(message);
      throw new Error(message);
    }
  };

  const openEmailActions = () => {
    setEmailModalInitialValue(getValues("email") || "");
    setShowEmailActionsModal(true);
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
            {t("auth.logInTitle")}
          </ThemedText>
          <ThemedInput
            control={control}
            name="email"
            backgroundColors={{
              dark: Colors.dark.foreground.secondary,
            }}
            placeholder={t("auth.email")}
            accessibilityLabel={t("auth.emailAddress")}
            testID="login-email-input"
            rules={getEmailRules(t)}
            setErrorState={setEmailError}
            disabled={isFormDisabled}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
          />
          <ThemedInput
            control={control}
            name="password"
            backgroundColors={{
              dark: Colors.dark.foreground.secondary,
            }}
            placeholder={t("auth.password")}
            accessibilityLabel={t("auth.password")}
            testID="login-password-input"
            secureTextEntry
            rules={getPasswordRules(t)}
            containerStyle={{ marginBottom: hp("0.5%") }}
            setErrorState={setPasswordError}
            disabled={isFormDisabled}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
          />
          <ThemedText
            type="littleText"
            underline
            style={{
              alignSelf: "flex-start",
              marginLeft: tokens.spacing.sm,
              marginBottom: hp("1.25%"),
            }}
            onPress={openEmailActions}
            accessibilityRole="button"
            accessibilityLabel={t("auth.accessibility.accountHelp")}
            accessibilityHint={t("auth.accessibility.accountHelpHint")}
            testID="login-account-help"
          >
            {t("auth.accountHelp")}
          </ThemedText>
          <ThemedButton
            onPress={handleSubmit(handleLogin)}
            disabled={isFormDisabled}
            variant="brand"
            style={{ width: "50%", marginTop: tokens.spacing.sm }}
            accessibilityLabel={
              isFormDisabled
                ? t("auth.accessibility.loggingIn")
                : t("auth.accessibility.logIn")
            }
            accessibilityHint={t("auth.accessibility.logInHint")}
            testID="login-submit"
          >
            <ThemedText variant="inverted">
              {isFormDisabled ? t("auth.loggingIn") : t("auth.logIn")}
            </ThemedText>
          </ThemedButton>
        </View>
      </ThemedSurface>
      <EmailActionsModal
        visible={showEmailActionsModal}
        title={t("auth.accountHelpTitle")}
        initialEmail={emailModalInitialValue}
        onPasswordReset={handleResendPasswordReset}
        onVerificationResend={handleResendEmail}
        onDismiss={() => setShowEmailActionsModal(false)}
      />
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

export default Login;
