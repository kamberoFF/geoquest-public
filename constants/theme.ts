/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

export type ColorsType = {
  tint: {
    100: string; // Light tint for highlights and accents
    300: string; // Medium tint for buttons and interactive elements
    500: string; // Primary tint for main actions and highlights
    700: string; // Dark tint for active states and emphasis
    900: string; // Very dark tint for selected states and strong emphasis
  };
  shade: {
    100: string; // Light shade for subtle backgrounds and borders
    300: string; // Medium shade for cards and secondary elements
    500: string; // Primary shade for main backgrounds and containers
    700: string; // Dark shade for strong backgrounds and emphasis
    900: string; // Very dark shade for deep backgrounds and high contrast
  };
  text: {
    primary: string; // Main headlines and body
    secondary: string; // Subtitles and metadata
    tertiary?: string; // Optional accents
    inverted: string; // Text on light/dark backgrounds
  };
  border: {
    subtle: string; // cards, dividers
    default: string; // inputs, outline buttons
    strong: string; // emphasized containers
    interactive: string; // focus / active
  };
  state: {
    pressed: string; // neutral pressed state for ghost/unstyled interactions
    pressedStrong: string; // stronger neutral active state
    accentSubtle: string; // selected chips and soft accent surfaces
    accentMuted: string; // stronger accent emphasis surfaces
    accentBorder: string; // selected outline or emphasized accent border
    destructiveSubtle: string; // destructive surfaces with preserved contrast
    destructiveMuted: string; // stronger destructive emphasis surfaces
    destructiveBorder: string; // destructive outline or emphasized border
    disabled: string; // disabled fills and non-interactive surfaces
  };
  foreground: {
    primary: string; // Main containers and cards
    secondary: string; // Nested containers and sidebars
    tertiary?: string; // Optional accents
  };
  background: {
    primary: string; // Main app background
    secondary: string; // Cards, sidebars, distinct sections
    tertiary?: string; // Optional accents
  };
  map: {
    fill: {
      visited: string;
      // Semi-transparent fill for visited countries.
      // Must allow map details and labels to remain visible.

      selected: string;
      // Stronger fill for the actively selected country.
      // Should be visually dominant but not fully opaque.

      visitedAndSelected: string;
      // Highest emphasis state.
      // Used when a country is both visited and currently selected.
    };

    stroke: {
      visited: string;
      // Border for visited countries.
      // Slightly darker than fill to keep geographic separation.

      selected: string;
      // Border for selected country.
      // Should be crisp and clearly visible at all zoom levels.

      visitedAndSelected: string;
      // Strongest border state for combined interaction.
    };
  };
  gradient: {
    primary: string[]; // Primary gradient colors
    secondary: string[]; // Secondary gradient colors
    tertiary?: string[]; // Optional accent gradients
  };
  effect: {
    overlay: string; // Standard modal and dialog scrim
    overlayStrong: string; // Strong immersive media scrim
    shadow: string; // Shared shadow base color
    overlayText: string; // Text and icons shown on dark overlays
  };
};

export const Colors: {
  light: ColorsType;
  dark: ColorsType;
  info: {
    success: string;
    warning: string;
    error: string;
    help: string;
    destructive: string;
    action: string;
  };
} = {
  light: {
    tint: {
      100: "#E3F2FF",
      300: "#9CD5FF",
      500: "#4988C4",
      700: "#2F6EA8",
      900: "#1C4D8D",
    },

    shade: {
      100: "#F5F5F5",
      300: "#D6D6D6",
      500: "#9E9E9E",
      700: "#696969",
      900: "#404040",
    },

    text: {
      primary: "#0B0B0B", // unchanged — main body, headlines
      secondary: "#6B6B6B", // was #2A2A2A — now clearly dimmed: subtitles, placeholders, metadata
      tertiary: "#9E9E9E", // was #6F6F6F — pushed further out for rare use (hints, disabled)
      inverted: "#FFFFFF",
    },

    border: {
      subtle: "#E6E6E6", // почти divider
      default: "#D1D1D1", // input / outline button
      strong: "#B8B8B8", // emphasized container
      interactive: "#4988C4", // brand focus
    },

    state: {
      pressed: "#EDEDEF",
      pressedStrong: "#E2E2E5",
      accentSubtle: "#E8F3FF",
      accentMuted: "#D6E9FB",
      accentBorder: "#9CD5FF",
      destructiveSubtle: "#FDEDEC",
      destructiveMuted: "#F9D8D5",
      destructiveBorder: "#F0B0AB",
      disabled: "#EAEAEB",
    },

    background: {
      primary: "#F0F2F5", // page — slightly cool, mid-light
      secondary: "#E8EBF0", // section — a step darker
      tertiary: "#DDE1E8", // inset / pressed — darkest bg layer
    },

    foreground: {
      primary: "#FFFFFF", // card / surface — pure white, clearly above bg
      secondary: "#F7F8FA", // soft card — barely off-white
      tertiary: "#F0F2F5", // subtle surface — matches bg.primary (flush panels)
    },

    map: {
      fill: {
        visited: "rgba(73,136,196,0.22)",
        selected: "rgba(156,213,255,0.55)",
        visitedAndSelected: "rgba(28,77,141,0.50)",
      },
      stroke: {
        visited: "#4988C4",
        selected: "#9CD5FF",
        visitedAndSelected: "#1C4D8D",
      },
    },

    gradient: {
      primary: ["#9CD5FF", "#4988C4", "#1C4D8D"],
      secondary: ["#B3FFAB", "#12FFF7"],
    },
    effect: {
      overlay: "rgba(0, 0, 0, 0.4)",
      overlayStrong: "rgba(0, 0, 0, 0.95)",
      shadow: "#000000",
      overlayText: "#FFFFFF",
    },
  },
  dark: {
    tint: {
      100: "#FFF3B0",
      300: "#FFD400",
      500: "#FFC300",
      700: "#FFB000",
      900: "#FF8C00",
    },

    shade: {
      100: "#121212",
      300: "#1E1E1E",
      500: "#2A2A2A",
      700: "#404040",
      900: "#696969",
    },

    text: {
      primary: "#FFFFFF", // unchanged
      secondary: "#8A8A8A", // was #D0D0D0 — now uses the old tertiary value, clearly quieter
      tertiary: "#5A5A5A", // was #8A8A8A — pushed further out for rare use (hints, disabled)
      inverted: "#000000",
    },

    border: {
      subtle: "#262626",
      default: "#2F2F2F",
      strong: "#3D3D3D",
      interactive: "#FFC300",
    },

    state: {
      pressed: "#1E1E20",
      pressedStrong: "#27272A",
      accentSubtle: "#352C12",
      accentMuted: "#453A16",
      accentBorder: "#8B7520",
      destructiveSubtle: "#311616",
      destructiveMuted: "#442020",
      destructiveBorder: "#7D3A36",
      disabled: "#1C1C1E",
    },

    background: {
      primary: "#000000", // page
      secondary: "#121212", // section
      tertiary: "#1A1A1A", // inset / pressed
    },

    foreground: {
      primary: "#121212", // card / surface
      secondary: "#1A1A1A", // soft card
      tertiary: "#222222", // subtle surface
    },

    map: {
      fill: {
        visited: "rgba(255,195,0,0.22)",
        selected: "rgba(255,212,0,0.55)",
        visitedAndSelected: "rgba(255,140,0,0.60)",
      },
      stroke: {
        visited: "#FFC300",
        selected: "#FFF3B0",
        visitedAndSelected: "#FF8C00",
      },
    },

    gradient: {
      primary: ["#FF8C00", "#FFC300", "#FFD400"],
      secondary: ["#F83F3F", "#F7B150"],
    },
    effect: {
      overlay: "rgba(0, 0, 0, 0.4)",
      overlayStrong: "rgba(0, 0, 0, 0.95)",
      shadow: "#000000",
      overlayText: "#FFFFFF",
    },
  },
  info: {
    success: "#36d355",
    warning: "#ff9500",
    error: "#F10000",
    help: "#2563EB",
    destructive: "#F10000",
    action: "#2563EB",
  },
};

export const Fonts = {
  // Nunito font family
  extraLight: "Nunito_200ExtraLight",
  light: "Nunito_300Light",
  regular: "Nunito_400Regular",
  medium: "Nunito_500Medium",
  semiBold: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
  extraBold: "Nunito_800ExtraBold",
  black: "Nunito_900Black",
  // Italic variants
  extraLightItalic: "Nunito_200ExtraLight_Italic",
  lightItalic: "Nunito_300Light_Italic",
  regularItalic: "Nunito_400Regular_Italic",
  mediumItalic: "Nunito_500Medium_Italic",
  semiBoldItalic: "Nunito_600SemiBold_Italic",
  boldItalic: "Nunito_700Bold_Italic",
  extraBoldItalic: "Nunito_800ExtraBold_Italic",
  blackItalic: "Nunito_900Black_Italic",
};
