import { LegalDocument } from "@/components/legal-document";
import { termsContentByLocale } from "@/constants/legal-terms-content";
import { useLocale } from "@/hooks/use-locale";
import { useTranslation } from "react-i18next";

export default function TermsOfService() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  return (
    <LegalDocument
      title={t("web.legal.termsTitle")}
      effectiveDate={t("web.legal.termsEffectiveDate")}
      sections={termsContentByLocale[locale]}
    />
  );
}
