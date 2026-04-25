import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { StyleSheet } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

export default function MapScreenWeb() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.message}>
        Map is available in the mobile app.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: hp(2),
  },
  message: {
    textAlign: "center",
    opacity: 0.75,
  },
});
