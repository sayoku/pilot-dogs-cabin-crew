/**
 * Home screen, route `/`. Placeholder that replaces the Expo starter's demo screen until the Home
 * task is built. Owner Anna P.
 */
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

/**
 * Placeholder Home screen.
 *
 * Accessibility: the app name is a header so VoiceOver announces it first. Nothing is tappable.
 *
 * @returns The app name and a placeholder line.
 */
export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" accessibilityRole="header" style={styles.centerText}>
          Pilot Dogs Cabin Crew
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.centerText}>
          PLACEHOLDER home screen
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  centerText: {
    textAlign: 'center',
  },
});
