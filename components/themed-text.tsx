import { Fonts } from "@/constants/theme";
import {
  useAccentColor,
  useInfoColor,
  useTextColor,
  VariantMap,
} from "@/hooks/use-theme-color";
import { Ref } from "react";
import { StyleSheet, Text, type TextProps } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

type ThemedTextType =
  | "default"
  | "title"
  | "littleTitle"
  | "defaultSemiBold"
  | "defaultBold"
  | "mediumText"
  | "subtitle"
  | "link"
  | "error"
  | "littleText";

export type ThemedTextProps = TextProps & {
  textColors?: { light?: string; dark?: string };
  variant?: VariantMap["text"];
  type?: ThemedTextType;
  underline?: boolean;
  ref?: Ref<Text>;
};

const TEXT_STYLE_BY_TYPE: Record<ThemedTextType, keyof typeof styles> = {
  default: "default",
  title: "title",
  littleTitle: "littleTitle",
  defaultSemiBold: "defaultSemiBold",
  defaultBold: "defaultBold",
  mediumText: "mediumText",
  subtitle: "subtitle",
  link: "link",
  error: "error",
  littleText: "littleText",
};

export function ThemedText({
  style,
  textColors,
  variant = "primary",
  type = "default",
  underline = false,
  ref,
  ...rest
}: ThemedTextProps) {
  const color = useTextColor(variant, textColors);
  const linkColor = useAccentColor();
  const errorColorProp = useInfoColor("destructive");

  const resolvedColor =
    type === "link" ? linkColor : type === "error" ? errorColorProp : color;
  const textTypeStyle = styles[TEXT_STYLE_BY_TYPE[type]];

  return (
    <Text
      ref={ref}
      style={[
        {
          color: resolvedColor,
          textAlign: "center",
          textAlignVertical: "center",
          fontFamily: Fonts.regular,
        },
        underline
          ? { textDecorationColor: resolvedColor, ...styles.underline }
          : undefined,
        textTypeStyle,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: hp("2%"),
    lineHeight: 24,
    fontFamily: Fonts.regular,
  },
  defaultSemiBold: {
    fontSize: hp("2%"),
    lineHeight: 24,
    fontFamily: Fonts.semiBold,
  },
  defaultBold: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
  },
  title: {
    fontSize: hp("4%"),
    fontFamily: Fonts.bold,
    lineHeight: 32,
  },
  littleTitle: {
    fontSize: hp("3%"),
    fontFamily: Fonts.bold,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.bold,
  },
  mediumText: {
    fontSize: hp("1.8%"),
    lineHeight: 18,
    fontFamily: Fonts.regular,
  },
  link: {
    lineHeight: 30,
    fontSize: hp("2%"),
    fontFamily: Fonts.regular,
  },
  littleText: {
    fontSize: hp("1.5%"),
    lineHeight: 20,
    fontFamily: Fonts.regular,
  },
  error: {
    lineHeight: 20,
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
  },
  underline: {
    textDecorationStyle: "solid",
    textDecorationLine: "underline",
  },
});
