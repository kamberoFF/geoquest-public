import { useBorderColor, useTextColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import {
    SEARCH_INPUT_DEFAULT_SANITIZE_OPTIONS,
    SanitizeOptions,
    sanitizeText,
} from "@/utils/sanitizer";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    StyleProp,
    StyleSheet,
    TextInput,
    TextStyle,
    View,
    ViewProps,
} from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { ThemedButton } from "./button";
import { ThemedView } from "./themed-view";
import { IconSymbol as Ion } from "./ui/ionicons-icon.symbol";
import { IconSymbol as MI } from "./ui/mi-icon.symbol";

const Search = ({
  containerStyle = {},
  inputStyle,
  sanitized = true,
  sanitizationOptions,
  debounceTime = 300,
  placeholder,
  size = "default",
  search,
  setSearch,
}: {
  containerStyle?: ViewProps["style"];
  inputStyle?: StyleProp<TextStyle>;
  sanitized?: boolean;
  sanitizationOptions?: SanitizeOptions;
  debounceTime?: number;
  placeholder?: string;
  size?: "default" | "compact";
  search: string;
  setSearch: (value: string) => void;
}) => {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const tokens = useUiTokens();
  const { t } = useTranslation();

  const resolvedPlaceholder = placeholder ?? t("common.searchPlaceholder");

  const defaultBorderColor = useBorderColor("default");
  const placeholderTextColor = useTextColor("tertiary");
  const textColor = useTextColor("primary");
  const iconColor = useTextColor("secondary");

  const activeSanitizationOptions =
    sanitizationOptions ?? SEARCH_INPUT_DEFAULT_SANITIZE_OPTIONS;
  const isCompact = size === "compact";
  const controlHeight = isCompact ? hp("4.5%") : tokens.size.controlHeight;
  const iconButtonSize = isCompact ? hp("2.75%") : tokens.size.iconButton;
  const searchIconSize = isCompact ? hp("2.1%") : tokens.size.searchIcon;
  const inputFontSize = isCompact ? hp("1.7%") : tokens.typography.sub;

  // Local state for the input value (updates immediately, no sanitization)
  const [inputValue, setInputValue] = useState(search);

  // Sync inputValue with search prop when it changes externally
  useEffect(() => {
    setInputValue(search);
  }, [search]);

  // Debounce logic
  const debouncedSetSearch = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTextChange = useCallback(
    (text: string) => {
      // Update input immediately - NO sanitization here
      setInputValue(text);

      // Clear any existing timeout
      if (debouncedSetSearch.current !== null) {
        clearTimeout(debouncedSetSearch.current);
      }

      // Immediate update if no debounce
      if (!debounceTime || debounceTime <= 0) {
        // Sanitize only when actually setting search
        if (!sanitized) {
          setSearch(text);
        } else {
          const sanitizedText = sanitizeText(text, activeSanitizationOptions);
          setSearch(sanitizedText);
        }
        return;
      }

      // Set new debounce timeout - sanitize only after debounce
      debouncedSetSearch.current = setTimeout(() => {
        debouncedSetSearch.current = null;

        if (!sanitized) {
          setSearch(text);
        } else {
          const sanitizedText = sanitizeText(text, activeSanitizationOptions);
          setSearch(sanitizedText);
        }
      }, debounceTime);
    },
    [setSearch, sanitized, activeSanitizationOptions, debounceTime],
  );

  // Cleanup pending timeouts on unmount
  useEffect(() => {
    return () => {
      if (debouncedSetSearch.current !== null) {
        clearTimeout(debouncedSetSearch.current);
      }
    };
  }, []);

  // Clear search handler
  const handleClear = useCallback(() => {
    if (debouncedSetSearch.current !== null) {
      clearTimeout(debouncedSetSearch.current);
      debouncedSetSearch.current = null;
    }

    setInputValue("");
    setSearch("");
    inputRef.current?.blur();
  }, [setSearch]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          borderWidth: 1,
          width: "100%",
        },
        iconButton: {
          justifyContent: "center",
          alignItems: "center",
          padding: 0,
        },
        leadingSlot: {
          width: iconButtonSize,
          height: iconButtonSize,
          alignItems: "center",
          justifyContent: "center",
        },
        input: {
          flex: 1,
          fontSize: inputFontSize,
        },
      }),
    [iconButtonSize, inputFontSize],
  );

  return (
    <ThemedView
      variant="secondary"
      style={[
        styles.container,
        {
          borderColor: defaultBorderColor,
          borderRadius: tokens.radius.pill,
          height: controlHeight,
          paddingHorizontal: tokens.spacing.sm,
          gap: tokens.spacing.xs,
        },
        containerStyle,
      ]}
    >
      <View style={styles.leadingSlot}>
        {isFocused ? (
          <ThemedButton
            variant="ghost"
            style={[
              styles.iconButton,
              {
                width: iconButtonSize,
                height: iconButtonSize,
                borderRadius: tokens.radius.round,
              },
            ]}
            onPress={() => inputRef.current?.blur()}
          >
            <Ion name="arrow-back" size={searchIconSize} />
          </ThemedButton>
        ) : (
          <MI
            name="search"
            size={searchIconSize}
            lightColor={iconColor}
            darkColor={iconColor}
          />
        )}
      </View>

      <TextInput
        ref={inputRef}
        style={[
          styles.input,
          isCompact
            ? { paddingVertical: 0, textAlignVertical: "center" }
            : null,
          { color: textColor },
          inputStyle,
        ]}
        value={inputValue}
        onChangeText={handleTextChange}
        placeholder={resolvedPlaceholder}
        placeholderTextColor={placeholderTextColor}
        autoCorrect={false}
        multiline={false}
        autoCapitalize="none"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />

      {isFocused && inputValue.length > 0 && (
        <ThemedButton
          variant="ghost"
          onPress={handleClear}
          style={[
            styles.iconButton,
            {
              width: iconButtonSize,
              height: iconButtonSize,
              borderRadius: tokens.radius.round,
            },
          ]}
        >
          <MI
            name="close"
            size={searchIconSize}
            lightColor={iconColor}
            darkColor={iconColor}
          />
        </ThemedButton>
      )}
    </ThemedView>
  );
};

export default Search;
