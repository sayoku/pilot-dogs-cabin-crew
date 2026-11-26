/**
 * Stack navigator for FAQ browse (`/faq` and `/faq/<topicId>`). Gives the topic screen a native
 * back button to the topic list, which follows the list then detail rule (AGENTS.md section 8).
 * Expo Router uses this automatically for every route under src/app/faq/. Owner Nipun.
 */
import { Stack } from 'expo-router';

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
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[topicId]" options={{ title: 'Questions' }} />
    </Stack>
  );
}
