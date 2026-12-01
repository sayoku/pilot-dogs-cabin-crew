/**
 * Stack navigator for FAQ browse (`/faq` and `/faq/<topicId>`). Gives the topic screen a native
 * back button to the topic list, which follows the list then detail rule (AGENTS.md section 8).
 * Expo Router uses this automatically for every route under src/app/faq/. Owner Nipun.
 */
import { Stack } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

/**
 * FAQ browse stack.
 *
 * The topic list draws its own title, so its native header is hidden. The topic screen keeps the
 * native header for its back button, and sets the header title to the topic name itself.
 *
 * @returns The Stack navigator for the faq routes.
 */
export default function FaqLayout() {
  return (
    <View style={styles.container}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="[topicId]" options={{ title: 'Questions' }} />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // On web the tab bar (app-tabs.web.tsx) floats over the top of the page. Offset the whole
    // stack, header included, by the same Spacing.six that explore.tsx uses for this.
    paddingTop: Platform.OS === 'web' ? Spacing.six : 0,
  },
});
