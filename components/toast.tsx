import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useEffectColor, useInfoColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React, { useEffect, useRef } from "react";
import { Animated, PanResponder, StyleSheet } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconSymbol as MI } from "./ui/mi-icon.symbol";

export type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onHide?: () => void;
  top?: number;
  indexOffset?: number;
}

const SWIPE_THRESHOLD = wp("20%"); // swipe-horiz px threshold
const UP_SWIPE_THRESHOLD = hp("5%"); // upwards translation required for dismissal

export const ThemedToast: React.FC<ToastProps> = ({
  message,
  type = "info",
  duration = 3000,
  onHide,
  top,
  indexOffset = 0,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const dragX = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const holdOpacity = useRef(new Animated.Value(1)).current;
  const dismissed = useRef(false);
  const isHolding = useRef(false);
  const durationRef = useRef(duration);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerStartRef = useRef<number | null>(null);
  const tokens = useUiTokens();
  const insets = useSafeAreaInsets();

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = (delay: number) => {
    clearTimer();
    timerStartRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      if (!dismissed.current && !isHolding.current) {
        dismiss("y", -hp("28%"));
      }
    }, delay);
  };

  const pauseTimer = () => {
    if (timerRef.current && timerStartRef.current !== null) {
      const elapsed = Date.now() - timerStartRef.current;
      durationRef.current = Math.max(0, durationRef.current - elapsed);
      clearTimer();
    }
  };

  const resumeTimer = () => {
    if (!dismissed.current && durationRef.current > 0) {
      startTimer(durationRef.current);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) =>
        Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
        isHolding.current = true;
        pauseTimer();
        Animated.timing(holdOpacity, {
          toValue: 0.85,
          duration: 100,
          useNativeDriver: true,
        }).start();
      },
      onPanResponderMove: (_evt, gestureState) => {
        const isHorizontal =
          Math.abs(gestureState.dx) >= Math.abs(gestureState.dy);
        if (isHorizontal) {
          dragX.setValue(gestureState.dx);
        } else if (gestureState.dy < 0) {
          dragY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_evt, gestureState) => {
        isHolding.current = false;
        Animated.timing(holdOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start();

        if (Math.abs(gestureState.dx) > SWIPE_THRESHOLD) {
          dismiss("x", gestureState.dx < 0 ? -wp("100%") : wp("100%"));
          return;
        }

        if (gestureState.dy < -UP_SWIPE_THRESHOLD) {
          dismiss("y", -hp("28%"));
          return;
        }

        // no dismissal threshold reached, restore to original position
        durationRef.current = Math.min(2000, duration);

        Animated.parallel([
          Animated.spring(dragX, {
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
          }),
        ]).start(() => {
          startTimer(durationRef.current);
        });
      },
      onPanResponderTerminate: () => {
        isHolding.current = false;
        Animated.timing(holdOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start();

        Animated.parallel([
          Animated.spring(dragX, {
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
          }),
        ]).start(() => {
          resumeTimer();
        });
      },
    }),
  ).current;

  const safeTop = top ?? insets.top + hp("1%") + indexOffset * hp("10%");

  const dismiss = (axis: "x" | "y", target: number) => {
    if (dismissed.current) return;
    dismissed.current = true;
    clearTimer();

    const animations = [
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ];

    if (axis === "x") {
      animations.push(
        Animated.timing(dragX, {
          toValue: target,
          duration: 180,
          useNativeDriver: true,
        }),
      );
    } else {
      animations.push(
        Animated.timing(dragY, {
          toValue: target,
          duration: 180,
          useNativeDriver: true,
        }),
      );
    }

    Animated.parallel(animations).start(() => {
      onHide?.();
    });
  };

  const animationOpacity = Animated.multiply(opacity, holdOpacity);

  // Use the theme hook for consistent info colors
  const successColor = useInfoColor("success");
  const warningColor = useInfoColor("warning");
  const errorColor = useInfoColor("error");
  const infoColor = useInfoColor("help");
  const shadowColor = useEffectColor("shadow");
  const overlayText = useEffectColor("overlayText");
  const onColorText = {
    light: overlayText,
    dark: overlayText,
  };

  useEffect(() => {
    durationRef.current = duration;

    const animateIn = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]);

    animateIn.start();
    startTimer(durationRef.current);

    return () => {
      clearTimer();
      animateIn.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, duration, opacity, translateY]);

  const getBackgroundColor = () => {
    switch (type) {
      case "success":
        return successColor;
      case "warning":
        return warningColor;
      case "error":
        return errorColor;
      case "info":
      default:
        return infoColor;
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return (
          <MI
            name="check"
            size={20}
            lightColor={onColorText.light}
            darkColor={onColorText.dark}
            style={styles.icon}
          />
        );
      case "error":
        return (
          <MI
            name="close"
            size={20}
            lightColor={onColorText.light}
            darkColor={onColorText.dark}
            style={styles.icon}
          />
        );
      case "warning":
        return (
          <MI
            name="warning"
            size={20}
            lightColor={onColorText.light}
            darkColor={onColorText.dark}
            style={styles.icon}
          />
        );
      case "info":
      default:
        return (
          <MI
            name="info"
            size={20}
            lightColor={onColorText.light}
            darkColor={onColorText.dark}
            style={styles.icon}
          />
        );
    }
  };

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${type} toast: ${message}`}
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          top: safeTop,
          opacity: animationOpacity,
          transform: [
            { translateX: dragX },
            { translateY: Animated.add(translateY, dragY) },
          ],
        },
      ]}
    >
      <ThemedView
        style={[
          styles.toast,
          {
            backgroundColor: getBackgroundColor(),
            shadowColor,
            borderRadius: tokens.radius.lg,
          },
        ]}
      >
        {getIcon()}
        <ThemedText textColors={onColorText} style={styles.message}>
          {message}
        </ThemedText>
      </ThemedView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 9999,
    elevation: 9999,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp("1.5%"),
    paddingHorizontal: Math.min(wp("4%"), 20),
    shadowOffset: {
      width: 0,
      height: hp("0.5%"),
    },
    shadowOpacity: 0.25,
    shadowRadius: hp("0.5%"),
    elevation: 5,
  },
  icon: {
    marginRight: Math.min(wp("3%"), 12),
  },
  message: {
    flex: 1,
    fontSize: hp("1.75%"),
    textAlign: "left",
    flexWrap: "wrap",
  },
});
