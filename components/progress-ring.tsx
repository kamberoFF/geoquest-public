import { TOTAL_COUNTRIES } from "@/constants/map";
import { Fonts } from "@/constants/theme";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import Svg, { Circle } from "react-native-svg";

const RING_SIZE = Math.min(hp("16%"), 120);
const STROKE_WIDTH = Math.min(hp("1%"), 8);
const RING_RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export { RING_SIZE };

export const ProgressRing = memo(
  ({
    count,
    trackColor,
    accentColor,
    countColor,
    totalColor,
    total = TOTAL_COUNTRIES,
  }: {
    count: number;
    trackColor: string;
    accentColor: string;
    countColor: string;
    totalColor: string;
    total?: number;
  }) => {
    const { t } = useTranslation();
    const progress = Math.min(count / total, 1);
    const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

    return (
      <View style={styles.ringWrapper}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={trackColor}
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={accentColor}
            strokeWidth={STROKE_WIDTH}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            rotation={-90}
            origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.ringCount, { color: countColor }]}>{count}</Text>
          <Text style={[styles.ringTotal, { color: totalColor }]}>
            {t("components.progressRing.of")} {total}
          </Text>
        </View>
      </View>
    );
  },
);
ProgressRing.displayName = "ProgressRing";

const styles = StyleSheet.create({
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  ringCount: {
    fontSize: Math.min(hp("4%"), 32),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
  },
  ringTotal: {
    fontSize: Math.min(hp("1.25%"), 12),
    fontFamily: Fonts.regular,
    marginTop: hp("0.25%"),
  },
});
