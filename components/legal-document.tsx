import { Fonts } from "@/constants/theme";
import {
    useBackgroundColor,
    useBorderColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Link } from "expo-router";
import Head from "expo-router/head";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { ThemedSafeView } from "./themed-safe-view";
import { ThemedText } from "./themed-text";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LegalSubsection = {
  id: string;
  title: string;
  content: string;
};

export type LegalSection = {
  id: number;
  title: string;
  content?: string;
  subsections?: LegalSubsection[];
};

type Props = {
  /** Browser tab title — also shown prominently on the page. */
  title: string;
  effectiveDate: string;
  sections: LegalSection[];
};

type ContentBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] };

const listItemRegex = /^(?:[\u2022\-\*]|\d+\.)\s+(.*)$/;

function parseContent(content: string): ContentBlock[] {
  return content
    .split("\n\n")
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const lines = chunk
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const items = lines.map((line) => {
        const match = line.match(listItemRegex);
        return match ? match[1] : null;
      });

      if (items.length > 0 && items.every((item) => item !== null)) {
        return { kind: "list", items: items as string[] };
      }

      return { kind: "paragraph", text: lines.join("\n") };
    });
}

function renderContent(content: string) {
  return parseContent(content).map((block, index) => {
    if (block.kind === "list") {
      return (
        <View key={`list-${index}`} style={styles.list}>
          {block.items.map((item, itemIdx) => (
            <View key={`list-item-${index}-${itemIdx}`} style={styles.listItem}>
              <ThemedText variant="secondary" style={styles.listBullet}>
                •
              </ThemedText>
              <ThemedText variant="secondary" style={styles.listItemText}>
                {item}
              </ThemedText>
            </View>
          ))}
        </View>
      );
    }

    return (
      <ThemedText
        key={`p-${index}`}
        variant="secondary"
        style={[styles.bodyText, index > 0 && styles.paragraphGap]}
      >
        {block.text}
      </ThemedText>
    );
  });
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LegalDocument({ title, effectiveDate, sections }: Props) {
  const bg = useBackgroundColor("primary");
  const borderColor = useBorderColor("subtle");
  const accentBorder = useBorderColor("interactive");
  const backLinkColor = useTextColor("tertiary");
  const layout = useUiTokens();
  const { t } = useTranslation();

  const renderedSections = useMemo(
    () =>
      sections.map((section, idx) => (
        <View
          key={section.id}
          style={[
            styles.section,
            idx > 0 && {
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: borderColor,
            },
          ]}
        >
          <ThemedText style={styles.sectionHeading}>
            <ThemedText variant="secondary" style={styles.sectionNum}>
              {section.id}.{"  "}
            </ThemedText>
            {section.title}
          </ThemedText>

          {section.content && renderContent(section.content)}

          {section.subsections?.map((sub) => (
            <View
              key={sub.id}
              style={[styles.subsection, { borderLeftColor: accentBorder }]}
            >
              <ThemedText style={styles.subsectionHeading}>
                {sub.id}
                {"  "}
                {sub.title}
              </ThemedText>
              {renderContent(sub.content)}
            </View>
          ))}
        </View>
      )),
    [sections, borderColor, accentBorder],
  );

  return (
    <>
      <Head>
        <title>{`${title} — GeoQuest`}</title>
        <meta name="description" content={`GeoQuest ${title}`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <ThemedSafeView
        edges={["top", "bottom"]}
        style={[
          styles.root,
          { backgroundColor: bg, paddingVertical: layout.spacing.sectionV },
        ]}
      >
        <View
          style={[styles.page, { paddingHorizontal: layout.spacing.webPageX }]}
        >
          {/* ---- Back nav ---- */}
          <Link href="/" style={[styles.backLink, { color: backLinkColor }]}>
            {t("web.legal.backToHome")}
          </Link>

          {/* ---- Header ---- */}
          <View style={styles.header}>
            <ThemedText style={styles.docTitle}>{title}</ThemedText>
            <ThemedText variant="tertiary" style={styles.effectiveDate}>
              {t("web.legal.effectiveAsOf", { date: effectiveDate })}
            </ThemedText>
          </View>

          <View style={[styles.headerRule, { backgroundColor: borderColor }]} />

          {/* ---- Sections ---- */}
          {renderedSections}
        </View>
      </ThemedSafeView>
    </>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  root: {
    width: "100%",
    flexGrow: 1,
    alignItems: "center",
  },
  page: {
    width: "100%",
  },

  // Back nav
  backLink: {
    fontSize: hp(1.5),
    fontFamily: Fonts.semiBold,
    marginBottom: hp(3),
  },

  // Header
  header: {
    marginBottom: hp(2),
    alignItems: "flex-start",
  },
  docTitle: {
    fontSize: hp(4),
    fontFamily: Fonts.bold,
    letterSpacing: -0.25,
    lineHeight: hp(4),
    marginBottom: hp(1.25),
    textAlign: "left",
  },
  effectiveDate: {
    fontSize: hp(1.5),
    fontFamily: Fonts.regular,
    textAlign: "left",
  },
  headerRule: {
    height: StyleSheet.hairlineWidth,
    marginBottom: hp(1),
  },

  // Sections
  section: {
    paddingVertical: hp(3.5),
  },
  sectionHeading: {
    fontSize: hp(2.5),
    fontFamily: Fonts.bold,
    marginBottom: hp(1.5),
    lineHeight: hp(3.5),
    textAlign: "left",
  },
  sectionNum: {
    fontSize: hp(2.5),
    fontFamily: Fonts.bold,
    textAlign: "left",
  },
  bodyText: {
    fontSize: hp(2),
    fontFamily: Fonts.regular,
    lineHeight: hp(3.2),
    textAlign: "left",
  },
  paragraphGap: {
    marginTop: hp(1.25),
  },

  // Subsections
  subsection: {
    marginTop: hp(2),
    paddingLeft: wp(3),
    borderLeftWidth: 2,
  },
  subsectionHeading: {
    fontSize: hp(2),
    fontFamily: Fonts.semiBold,
    marginBottom: hp(0.75),
    lineHeight: hp(3),
    textAlign: "left",
  },

  // Lists
  list: {
    marginTop: hp(0.75),
    marginBottom: hp(0.75),
    paddingLeft: wp(1),
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: hp(0.5),
  },
  listBullet: {
    fontSize: hp(2.5),
    fontFamily: Fonts.regular,
    marginRight: wp(2),
    lineHeight: hp(3.2),
  },
  listItemText: {
    flexShrink: 1,
    fontSize: hp(2),
    fontFamily: Fonts.regular,
    lineHeight: hp(3.2),
    textAlign: "left",
  },
});
