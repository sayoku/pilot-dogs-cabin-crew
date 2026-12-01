/**
 * FAQ topic list screen, route `/faq`. First screen of FAQ browse: lists every topic from
 * `GET /topics` and opens `/faq/<topicId>` (the FAQ list for that topic) on tap.
 * Nothing else imports this file. Owner Nipun.
 */
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

// Expo only inlines EXPO_PUBLIC_ vars when read as `process.env.NAME` exactly, so no destructuring.
// The localhost fallback works in the iOS simulator. Android emulators and phones need the .env value.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

/** A topic as returned by `GET /topics`. Mirrors `Topic` in docs/REGISTRY.md. */
type Topic = {
  topic_id: number;
  topic_name: string;
  description: string;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; topics: Topic[] };

/**
 * Screen that lists FAQ topics.
 *
 * Loads `GET /topics` on mount and again when the user taps "Try again" after an error.
 * Side effect: announces the result ("3 topics loaded" or the error) to the screen reader.
 *
 * Accessibility: the title is a header. Each topic is one button whose label reads the name and
 * description together, so VoiceOver reads a topic in a single swipe, with a hint saying it opens
 * that topic's questions. Rows have a 44pt minimum height and no fixed text heights, so they grow
 * with system text size.
 *
 * @returns The topic list, a loading spinner, or an error message with a retry button.
 */
export default function FaqTopicsScreen() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  // Bumped by "Try again" to re-run the fetch effect.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ignore a response that arrives after the screen unmounted or a newer attempt started.
    let current = true;

    fetch(`${API_URL}/topics`)
      .then((res) => {
        if (!res.ok) throw new Error(`GET /topics returned ${res.status}`);
        return res.json() as Promise<Topic[]>;
      })
      .then((topics) => {
        if (!current) return;
        setState({ status: 'loaded', topics });
        AccessibilityInfo.announceForAccessibility(
          topics.length === 1 ? '1 topic loaded' : `${topics.length} topics loaded`
        );
      })
      .catch(() => {
        if (!current) return;
        setState({ status: 'error' });
        AccessibilityInfo.announceForAccessibility('Could not load topics');
      });

    return () => {
      current = false;
    };
  }, [attempt]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="subtitle" accessibilityRole="header">
          FAQ topics
        </ThemedText>

        {state.status === 'loading' && (
          <ActivityIndicator accessibilityLabel="Loading topics" style={styles.status} />
        )}

        {state.status === 'error' && (
          <ThemedView style={styles.status}>
            <ThemedText>Could not load topics. Check your connection and try again.</ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Try again"
              accessibilityHint="Loads the topic list again"
              onPress={() => {
                // Reset here, not in the effect, so a retry renders the spinner in one pass.
                setState({ status: 'loading' });
                setAttempt((n) => n + 1);
              }}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
              <ThemedView type="backgroundElement" style={styles.retryInner}>
                <ThemedText>Try again</ThemedText>
              </ThemedView>
            </Pressable>
          </ThemedView>
        )}

        {state.status === 'loaded' && (
          <FlatList
            data={state.topics}
            keyExtractor={(topic) => String(topic.topic_id)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<ThemedText>No topics yet.</ThemedText>}
            renderItem={({ item }) => (
              <Link
                href={{
                  pathname: '/faq/[topicId]',
                  params: { topicId: item.topic_id, name: item.topic_name },
                }}
                asChild>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.topic_name}, ${item.description}`}
                  accessibilityHint="Opens questions for this topic"
                  style={({ pressed }) => pressed && styles.pressed}>
                  <ThemedView type="backgroundElement" style={styles.row}>
                    <ThemedText type="smallBold">{item.topic_name}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {item.description}
                    </ThemedText>
                  </ThemedView>
                </Pressable>
              </Link>
            )}
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  status: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  list: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  row: {
    minHeight: 44,
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  retryButton: {
    alignSelf: 'flex-start',
  },
  retryInner: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.five,
  },
  pressed: {
    opacity: 0.7,
  },
});
