import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { LoadingScreen } from "./loading-screen";

const RedirectAuthenticated = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { showError } = useToast();
  const { t } = useTranslation();
  const attemptedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const targetPath = user ? "/map" : "/onboarding";

    if (attemptedPathRef.current === targetPath) {
      return;
    }

    attemptedPathRef.current = targetPath;

    try {
      router.replace(targetPath);
    } catch (error) {
      console.error("[RedirectAuthenticated] Redirect failed:", error);
      attemptedPathRef.current = null;
      showError(t("common.couldntContinue"));
    }
  }, [isLoading, router, showError, user]);

  return (
    <>
      <LoadingScreen
        message={
          isLoading ? t("common.checkingAccount") : t("common.redirecting")
        }
        description={
          isLoading ? t("common.pleaseWaitSession") : t("common.takingYouRight")
        }
      />
    </>
  );
};

export default RedirectAuthenticated;
