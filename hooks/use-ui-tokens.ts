import { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

export function useUiTokens() {
  const { width, height } = useWindowDimensions();

  // Compute tokens dynamically so wp/hp updates on window resize
  // Safely clamp sizing so the layout is responsive on mobile but bounded on desktop
  const layout = useMemo(() => {
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;
    const isDesktop = width >= 1024;

    return {
      isMobile,
      isTablet,
      isDesktop,
      radius: {
        xs: hp(0.25),
        sm: hp(0.5),
        md: hp(1),
        lg: hp(1.5),
        xl: hp(2),
        xxl: hp(2.5),
        pill: hp(2.5),
        round: 999,
      },
      spacing: {
        xxs: hp("0.2%"),
        xs: hp("0.5%"),
        sm: hp("1%"),
        md: hp("1.5%"),
        lg: hp("2%"),
        xl: hp("2.5%"),
        // Layout edges
        pageX: isMobile ? wp(2) : isTablet ? wp(4) : wp(6),
        pageXWide: isMobile ? wp(4) : isTablet ? wp(4) : wp(6),
        // Web-specific layout & button tokens (responsive + clamped)
        webPageX: isMobile ? wp(6) : isTablet ? wp(4) : wp(6),
        webButtonPaddingV: Math.min(isMobile ? wp(4) : wp(2), 14),
        webButtonPaddingH: Math.min(isMobile ? wp(4) : wp(2), 20),
        webButtonIconSize: Math.min(isMobile ? wp(8) : wp(4), 30),
        webStoreButtonWidth: Math.min(Math.max(wp(22), 200), 240),
        sectionV: isMobile ? hp(4) : hp(6),
        borderRadius: hp(2),
        borderWidth: 1,
        // Gaps
        itemGap: wp("2%"),
        inlineGap: wp("1%"),
        controlGap: wp("1.5%"),
        gapXxs: wp(0.25),
        gapXs: wp(0.5),
        gapSm: wp(1),
        gapMd: wp(2),
        gapLg: wp(4),
        // Components
        buttonPaddingV: hp(1),
        buttonPaddingH: wp(2),
        cardPadding: hp(3),
      },
      size: {
        controlHeight: hp("5%"),
        iconButton: hp("3%"),
        searchIcon: hp("2.5%"),
        tabIcon: hp("2.5%"),
        floatingControl: wp("12%"),
        floatingAction: wp("16%"),
      },
      contentMax: {
        width: "100%" as const,
        alignSelf: "center" as const,
      },
      typography: {
        header: hp(2.5),
        headerProminent: hp(3),
        // Web scaling
        hero: isMobile ? hp(5) : isTablet ? hp(6) : hp(7),
        heroLineHeight: isMobile ? hp(6) : isTablet ? hp(7) : hp(8),
        sub: isMobile ? hp(2) : hp(2.5),
        subLineHeight: isMobile ? hp(3) : hp(3.5),
        section: isMobile ? hp(3.5) : hp(4.5),
        sectionLineHeight: isMobile ? hp(4) : hp(5),
        featureIcon: isMobile ? hp(3) : hp(3.5),
        featureTitle: isMobile ? hp(2) : hp(2.5),
        featureBody: isMobile ? hp(1.5) : hp(2),
        buttonLabel: isMobile ? hp(1.75) : hp(2),
        buttonSub: hp(1.25),
        buttonIcon: isMobile ? hp(3.5) : hp(4),
        stepNum: isMobile ? hp(3.5) : hp(4.5),
        stepTitle: isMobile ? hp(2) : hp(2.5),
        stepBody: isMobile ? hp(1.5) : hp(2),
        eyebrow: hp(1.5),
        comingSoon: hp(1.25),
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  return layout;
}
