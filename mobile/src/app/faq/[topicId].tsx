/**
 * FAQ list for one topic, route `/faq/<topicId>?name=<topic name>`. Opened from the topic list
 * (`faq/index.tsx`). Loads `GET /faqs?topic_id=<topicId>` and shows each question with its answer.
 * Owner Nipun.
 */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Same rule as faq/index.tsx: read exactly `process.env.EXPO_PUBLIC_API_URL` so Expo inlines it.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

/** An FAQ as returned by `GET /faqs`. Mirrors `Faq` in docs/REGISTRY.md. */
type Faq = {
  faq_id: number;
  topic_id: number;
  question_text: string;
  answer_text: string;
  date_created: string;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; faqs: Faq[] };

/**
 * Screen that lists the FAQs in one topic.
 *
 * Route params: `topicId` (path, the topic's id) and `name` (query, the topic name for the
 * header). `name` is passed by the topic list so this screen needs no extra `/topics` request.
 * Loads on mount and again on "Try again". Side effect: announces the result to the screen reader.
 *
 * Accessibility: each FAQ is one `accessible` group, so VoiceOver reads the question and answer in
 * a single swipe. The question text has the header role so VoiceOver users can jump between
 * questions with the headings rotor. Nothing here is tappable except "Try again".
 *
 * @returns The FAQ list, a loading spinner, or an error message with a retry button.
 */
export default function FaqTopicScreen() {
  const { topicId, name } = useLocalSearchParams<{ topicId: string; name?: string }>();
  const theme = useTheme();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  // Bumped by "Try again" to re-run the fetch effect.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ignore a response that arrives after the screen unmounted or a newer attempt started.
    let current = true;

    fetch(`${API_URL}/faqs?topic_id=${encodeURIComponent(topicId)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`GET /faqs returned ${res.status}`);
        return res.json() as Promise<Faq[]>;
      })
      .then((faqs) => {
        if (!current) return;
        setState({ status: 'loaded', faqs });
        AccessibilityInfo.announceForAccessibility(
          faqs.length === 1 ? '1 question loaded' : `${faqs.length} questions loaded`
        );
      })
      .catch(() => {
        if (!current) return;
        setState({ status: 'error' });
        AccessibilityInfo.announceForAccessibility('Could not load questions');
      });

    return () => {
      current = false;
    };
  }, [topicId, attempt]);

  // Loading, error and empty all render inside the list, so they get the same header inset.
  let emptyState;
  if (state.status === 'loading') {
    emptyState = <ActivityIndicator accessibilityLabel="Loading questions" style={styles.status} />;
  } else if (state.status === 'error') {
    emptyState = (
      <ThemedView style={styles.status}>
        <ThemedText>Could not load questions. Check your connection and try again.</ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Try again"
          accessibilityHint="Loads the questions again"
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
    );
  } else {
    emptyState = <ThemedText>No questions in this topic yet.</ThemedText>;
  }

  return (
    <>
      {name ? <Stack.Screen options={{ title: name }} /> : null}
      {/* The list must be the screen's first view and use automatic insets. Since iOS 26 the
          stack header is translucent and floats over the screen, and iOS only pushes content
          below it for that scroll view. See https://docs.expo.dev/router/advanced/stack/ */}
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: theme.background }}
        data={state.status === 'loaded' ? state.faqs : []}
        keyExtractor={(faq) => String(faq.faq_id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={emptyState}
        renderItem={({ item }) => (
          <ThemedView type="backgroundElement" accessible style={styles.row}>
            <ThemedText type="smallBold" accessibilityRole="header">
              {item.question_text}
            </ThemedText>
            <ThemedText type="small">{item.answer_text}</ThemedText>
          </ThemedView>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  status: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  list: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  row: {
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
