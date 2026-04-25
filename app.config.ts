import { ConfigContext, ExpoConfig } from "expo/config";

const getOwner = () => process.env.EXPO_OWNER ?? "anonymous-owner";

const getWebHost = () => {
  const webUrl = process.env.EXPO_PUBLIC_WEB_URL ?? "https://example.com";
  try {
    return new URL(webUrl).hostname;
  } catch {
    return webUrl;
  }
};

const getGoogleApiKey = () =>
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "your_google_maps_api_key";

const getExpoProjectId = () =>
  process.env.EXPO_EAS_PROJECT_ID ?? "your_eas_project_id";

const getAndroidPackage = () =>
  process.env.EXPO_ANDROID_PACKAGE ?? "com.anonymous.geoquest";

export default ({ config }: ConfigContext): ExpoConfig => {
  const webHost = getWebHost();
  const hosts = webHost.startsWith("www.")
    ? [webHost]
    : [webHost, `www.${webHost}`];

  return {
    ...config,
    owner: getOwner(),
    name: "GeoQuest",
    slug: "geoquest",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "geoquest",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
    },
    android: {
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: hosts.map((host) => ({
            scheme: "https",
            host,
            pathPrefix: "/confirm-email",
          })),
          category: ["BROWSABLE", "DEFAULT"],
        },
        {
          action: "VIEW",
          autoVerify: true,
          data: hosts.map((host) => ({
            scheme: "https",
            host,
            pathPrefix: "/reset-password",
          })),
          category: ["BROWSABLE", "DEFAULT"],
        },
      ],
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      config: {
        googleMaps: {
          apiKey: getGoogleApiKey(),
        },
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      softwareKeyboardLayoutMode: "pan",
      package: getAndroidPackage(),
    },
    web: {
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      [
        "expo-router",
        {
          headers: {
            "Cross-Origin-Embedder-Policy": "credentialless",
            "Cross-Origin-Opener-Policy": "same-origin",
          },
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#E6F4FE",
          dark: {
            backgroundColor: "#000000",
          },
        },
      ],
      [
        "@react-native-community/datetimepicker",
        {
          android: {
            datePicker: {
              windowBackground: {
                light: "#FAFAFA",
                dark: "#121212",
              },
              colorAccent: {
                light: "#4988C4",
                dark: "#FFC300",
              },
              textColorPrimary: {
                light: "#0B0B0B",
                dark: "#FFFFFF",
              },
              textColorSecondary: {
                light: "#4988C4",
                dark: "#FFC300",
              },
              colorControlActivated: {
                light: "#4988C4",
                dark: "#FFC300",
              },
            },
          },
        },
      ],
      "expo-sqlite",
      "expo-localization",
      "expo-build-properties",
      "expo-web-browser",
      [
        "expo-image-picker",
        {
          photosPermission:
            "Allow $(PRODUCT_NAME) to access your photos to add images to your trips.",
        },
      ],
      [
        "expo-asset",
        {
          assets: ["./assets/geodata/geodata.db"],
        },
      ],
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "Allow $(PRODUCT_NAME) to use your location to auto-centre the map when you open the app.",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      eas: {
        projectId: getExpoProjectId(),
      },
    },
  };
};