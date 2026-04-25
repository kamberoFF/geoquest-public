import {
  useBackgroundColor,
  useBorderColor,
  useInfoColor,
  useStateColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React, { Ref, useEffect } from "react";
import {
  ControllerProps,
  FieldPath,
  FieldValues,
  useController,
} from "react-hook-form";
import {
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

// ----------------------------------------------------------------------------
// Base Uncontrolled Input
// ----------------------------------------------------------------------------

export type ThemedTextInputProps = {
  backgroundColors?: { light?: string; dark?: string };
  placeholderTextColors?: { light?: string; dark?: string };
  borderColors?: { light?: string; dark?: string };
  textColors?: { light?: string; dark?: string };
  disabledBackgroundColors?: { light?: string; dark?: string };
  disabledBorderColors?: { light?: string; dark?: string };
  disabledTextColors?: { light?: string; dark?: string };
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
  errorText?: string;
  isError?: boolean;
  disabled?: boolean;
  ref?: Ref<TextInput>;
} & TextInputProps;

export function ThemedTextInput({
  textColors,
  placeholderTextColors,
  backgroundColors,
  borderColors,
  disabledTextColors = {},
  disabledBackgroundColors = {},
  disabledBorderColors = {},
  containerStyle,
  inputStyle,
  errorStyle,
  errorText,
  isError = false,
  placeholder,
  secureTextEntry,
  disabled,
  ref,
  ...textInputProps
}: ThemedTextInputProps) {
  const tokens = useUiTokens();

  // Theme colors
  const textColor = useTextColor("primary", textColors);
  const placeholderTextColor = useTextColor("secondary", placeholderTextColors);
  const tertiaryTextColor = useTextColor("tertiary");
  const backgroundColor = useBackgroundColor("secondary", backgroundColors);
  const borderColor = useBorderColor("default", borderColors);
  const destructiveColor = useInfoColor("destructive");
  const disabledSurfaceColor = useStateColor("disabled");

  // Fallbacks for disabled states
  const disabledTextColorFallback = tertiaryTextColor ?? textColor;
  const disabledPlaceholderTextColorFallback =
    tertiaryTextColor ?? placeholderTextColor;
  const disabledBackgroundColorFallback = disabledSurfaceColor;
  const disabledBorderColorFallback = disabledSurfaceColor;

  const hasError = isError || !!errorText;

  // Determine colors based on state (error > disabled > normal)
  const resolvedBorderColor = hasError
    ? destructiveColor
    : disabled === true
    ? disabledBorderColors?.light ?? disabledBorderColorFallback
    : borderColor;

  const resolvedTextColor = hasError
    ? destructiveColor
    : disabled === true
    ? disabledTextColors?.light ?? disabledTextColorFallback
    : textColor;

  const resolvedBackground =
    disabled === true
      ? disabledBackgroundColors?.light ?? disabledBackgroundColorFallback
      : backgroundColor;

  const resolvedPlaceholderTextColor =
    disabled === true
      ? placeholderTextColors?.light ?? disabledPlaceholderTextColorFallback
      : placeholderTextColors?.light ?? placeholderTextColor;

  return (
    <View
      style={[
        {
          width: "100%",
          marginTop: tokens.spacing.sm,
          backgroundColor: "transparent",
        },
        containerStyle,
      ]}
    >
      <ThemedView
        style={{
          borderWidth: 1,
          borderColor: resolvedBorderColor,
          borderRadius: tokens.radius.pill,
          opacity: disabled ? 0.75 : 1,
        }}
        backgroundColors={{
          light: resolvedBackground,
          dark: resolvedBackground,
        }}
      >
        <TextInput
          ref={ref}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          editable={!disabled}
          placeholderTextColor={resolvedPlaceholderTextColor}
          style={[
            {
              color: resolvedTextColor,
              backgroundColor: "transparent",
              paddingVertical: tokens.spacing.md,
              paddingHorizontal: tokens.spacing.pageX,
              borderRadius: tokens.radius.pill,
              fontSize: hp("1.5%"),
            },
            inputStyle,
          ]}
          {...textInputProps}
        />
      </ThemedView>
      {hasError && (
        <ThemedText
          type="error"
          style={[
            {
              textAlign: "left",
              marginLeft: tokens.spacing.pageX,
              marginTop: tokens.spacing.xxs,
            },
            errorStyle,
          ]}
        >
          {errorText || "Error"}
        </ThemedText>
      )}
    </View>
  );
}

// ----------------------------------------------------------------------------
// React-Hook-Form wrapper
// ----------------------------------------------------------------------------

type ControllerSubset<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<ControllerProps<TFieldValues, TName>, "render" | "style">;

type Props<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<
  ThemedTextInputProps,
  "value" | "onChangeText" | "errorText" | "isError"
> & {
  setErrorState?: React.Dispatch<React.SetStateAction<boolean>>;
} & ControllerSubset<TFieldValues, TName>;

export function ThemedInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  setErrorState,
  onFocus: externalOnFocus,
  onBlur: externalOnBlur,
  ref,
  ...rest
}: Props<TFieldValues, TName>) {
  const {
    field: { onChange, onBlur, value },
    fieldState: { error },
  } = useController({
    control,
    name,
    rules,
  });

  useEffect(() => {
    setErrorState?.(!!error);
  }, [error, setErrorState]);

  return (
    <ThemedTextInput
      ref={ref}
      value={value || ""}
      onChangeText={onChange}
      onFocus={(e) => {
        externalOnFocus?.(e);
      }}
      onBlur={(e) => {
        onBlur();
        externalOnBlur?.(e);
      }}
      isError={!!error}
      errorText={error?.message}
      {...rest}
    />
  );
}
