import {
    useAccentColor,
    useBorderColor,
    useEffectColor,
    useStateColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedButton } from "../button";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";
import { IconSymbol as MI } from "../ui/mi-icon.symbol";

export type PickerOption<T> = {
  label: string;
  value: T;
};

export type ThemedPickerModalProps<T> = {
  visible: boolean;
  title: string;
  options: PickerOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  onDismiss: () => void;
};

export function ThemedPickerModal<T>({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onDismiss,
}: ThemedPickerModalProps<T>) {
  const tokens = useUiTokens();
  const { t } = useTranslation();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const tintColor = useAccentColor();
  const selectedBg = useStateColor("accentSubtle");
  const selectedBorder = useStateColor("accentBorder");
  const tertiaryText = useTextColor("secondary");

  const handleSelect = (value: T) => {
    onSelect(value);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <SafeAreaView style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onDismiss}
          accessible={false}
        />
        <ThemedView
          style={[
            styles.container,
            {
              borderColor,
              borderWidth: 1,
              borderRadius: tokens.radius.xl,
              paddingHorizontal: wp("3.5%"),
            },
          ]}
        >
          <View style={styles.header}>
            <ThemedText type="defaultSemiBold" style={styles.title}>
              {title}
            </ThemedText>
          </View>

          <View style={styles.optionsContainer}>
            {options.map((option, index) => {
              const isSelected = option.value === selectedValue;
              return (
                <ThemedButton
                  variant="ghost"
                  key={index}
                  style={[
                    styles.option,
                    {
                      paddingHorizontal: tokens.spacing.pageX,
                      borderRadius: tokens.radius.md,
                    },
                    isSelected && {
                      backgroundColor: selectedBg,
                      borderColor: selectedBorder,
                    },
                  ]}
                  onPress={() => handleSelect(option.value)}
                  accessibilityLabel={option.label}
                  accessibilityHint="Selects this option and closes the picker"
                  accessibilityState={{ selected: isSelected }}
                  testID={`picker-option-${String(option.value)}`}
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      isSelected && { fontWeight: "600" },
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                  {isSelected && (
                    <MI
                      name="check"
                      size={hp(2.2)}
                      lightColor={tintColor}
                      darkColor={tintColor}
                    />
                  )}
                </ThemedButton>
              );
            })}
          </View>

          <ThemedButton
            variant="ghost"
            style={[styles.cancelButton, { borderRadius: tokens.radius.md }]}
            onPress={onDismiss}
            accessibilityLabel="Cancel picker"
            accessibilityHint="Closes the picker without changing the selected option"
            testID="picker-cancel-button"
          >
            <ThemedText style={[styles.cancelText, { color: tertiaryText }]}>
              {t("common.cancel")}
            </ThemedText>
          </ThemedButton>
        </ThemedView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp("80%"),
    maxWidth: 310,
    overflow: "hidden",
    paddingVertical: hp("1.8%"),
  },
  header: {
    marginBottom: hp("1%"),
  },
  title: {
    textAlign: "center",
  },
  optionsContainer: {
    marginBottom: hp("1%"),
    gap: 2,
  },
  option: {
    width: "100%",
    height: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp("1.6%"),
    borderWidth: 1,
    borderColor: "transparent",
  },
  optionText: {
    fontSize: hp("1.8%"),
  },
  cancelButton: {
    width: "100%",
    height: "auto",
    paddingVertical: hp("1.5%"),
    alignItems: "center",
  },
  cancelText: {
    fontSize: hp("1.8%"),
    fontWeight: "500",
  },
});
