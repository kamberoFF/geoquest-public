import { LegalDocument } from "@/components/legal-document";
import { privacyContentByLocale } from "@/constants/legal-privacy-content";
import { useLocale } from "@/hooks/use-locale";
import { useTranslation } from "react-i18next";

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  return (
    <LegalDocument
      title={t("web.legal.privacyPolicyTitle")}
      effectiveDate={t("web.legal.privacyEffectiveDate")}
      sections={privacyContentByLocale[locale]}
    />
  );
}
