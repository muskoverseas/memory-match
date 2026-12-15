import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { MAX_NAME_LENGTH, useTripProgress } from '../hooks/useTripProgress';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import { WELCOME_IMAGE } from '../theme/tripAssets';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';

/**
 * Asks for a nickname before the first trip, or lets the player change it
 * later. The name is saved on this device only.
 */
export function WelcomeScreen({ navigation, route }: RootStackScreenProps<'Welcome'>) {
  const { colors } = useTheme();
  const { name, setName } = useTripProgress();
  const editing = route.params?.editing === true;
  const [draft, setDraft] = useState(name);

  const trimmed = draft.trim();

  const handleSave = () => {
    if (trimmed.length === 0) return;
    setName(trimmed);
    if (editing) {
      navigation.goBack();
    } else {
      navigation.replace('TripMap');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* The soft circle keeps the cream paper plane in the artwork visible on the cream background. */}
          <View style={[styles.artCircle, { backgroundColor: colors.accentSoft }]}>
            <Image source={WELCOME_IMAGE} style={styles.art} resizeMode="contain" />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {editing ? 'Change your name' : 'Ready for a world trip?'}
          </Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            {editing
              ? 'This is the name written in your passport.'
              : 'Match flags, visit countries and collect a stamp from each one.'}
          </Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>What should we call you?</Text>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Your nickname"
              placeholderTextColor={colors.textSecondary}
              maxLength={MAX_NAME_LENGTH}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSave}
              accessibilityLabel="Your nickname"
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.accent, color: colors.textPrimary },
              ]}
            />
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Use a nickname, not your full name. It is saved only on this device.
            </Text>
          </View>

          <AppButton
            label={editing ? 'Save' : 'Start the trip'}
            icon={editing ? 'checkmark' : 'airplane'}
            onPress={handleSave}
            disabled={trimmed.length === 0}
            variant="primary"
          />
          {editing && <AppButton label="Cancel" onPress={() => navigation.goBack()} variant="secondary" />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  artCircle: {
    alignSelf: 'center',
    width: 220,
    height: 220,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  art: {
    width: 230,
    height: 230,
  },
  title: {
    fontSize: typography.title.fontSize,
    fontFamily: typography.title.fontFamily,
    lineHeight: typography.title.lineHeight,
    textAlign: 'center',
  },
  body: {
    fontSize: typography.body.fontSize,
    fontFamily: typography.body.fontFamily,
    lineHeight: typography.body.lineHeight,
    textAlign: 'center',
  },
  field: {
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  label: {
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  input: {
    borderWidth: 2,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  hint: {
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    lineHeight: typography.caption.lineHeight,
  },
});
