import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';
import { BottomTabInset, Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INK_OVERLAY = 'rgba(36, 26, 5, 0.12)';

type FormErrors = {
  email?: string;
  password?: string;
};

type SignInScreenProps = {
  onSignIn?: (values: { email: string; password: string }) => Promise<void> | void;
  onSignUpPress?: () => void;
};

export default function SignInScreen({ onSignIn, onSignUpPress }: SignInScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    return nextErrors;
  };

  const handleSubmit = async () => {
    if (submitting) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await onSignIn?.({
        email: email.trim().toLowerCase(),
        password: password,
      });
    } catch (error) {
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const contentPadding = Platform.select({
    web: {
      paddingTop: Spacing.six + Spacing.five,
      paddingBottom: Spacing.five,
    },
    default: {
      paddingTop: insets.top + Spacing.five,
      paddingBottom: insets.bottom + BottomTabInset + Spacing.five,
    },
  });

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View pointerEvents="none" style={styles.decor}>
        <View style={[styles.halo, { backgroundColor: theme.accentSoft }]} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, contentPadding]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <ThemedText style={[styles.title, { color: theme.text, fontFamily: Fonts.serif }]}>
              Welcome back
              <ThemedText style={[styles.title, { color: theme.accentStrong, fontFamily: Fonts.serif }]}>
                .
              </ThemedText>
            </ThemedText>

            <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
              Sign in to continue to your account.
            </ThemedText>
          </View>

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.form}>
              <TextField
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                  if (formError) {
                    setFormError('');
                  }
                }}
                error={errors.email}
                editable={!submitting}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />

              <TextField
                inputRef={passwordRef}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                  if (formError) {
                    setFormError('');
                  }
                }}
                error={errors.password}
                secure
                editable={!submitting}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />

              {formError ? (
                <View style={[styles.formError, { backgroundColor: theme.dangerSoft }]}>
                  <ThemedText type="small" style={{ color: theme.danger }}>
                    {formError}
                  </ThemedText>
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                disabled={submitting}
                onPress={handleSubmit}
                style={styles.pressable}>
                {({ pressed }) => (
                  <LinearGradient
                    colors={[theme.accentGradientStart, theme.accentGradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.primaryButton,
                      pressed && !submitting && styles.primaryButtonPressed,
                      submitting && styles.primaryButtonDisabled,
                    ]}>
                    {submitting ? (
                      <ActivityIndicator color={theme.accentText} />
                    ) : (
                      <>
                        <ThemedText style={[styles.primaryButtonLabel, { color: theme.accentText }]}>
                          Sign in
                        </ThemedText>
                        <View style={[styles.arrowBadge, { backgroundColor: INK_OVERLAY }]}>
                          <ThemedText style={[styles.arrow, { color: theme.accentText }]}>→</ThemedText>
                        </View>
                      </>
                    )}
                  </LinearGradient>
                )}
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary">
              Don't have an account?
            </ThemedText>
            <Pressable onPress={onSignUpPress} hitSlop={8}>
              <ThemedText type="smallBold" style={{ color: theme.accentStrong }}>
                Create one
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  decor: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 420,
    overflow: 'hidden',
  },
  halo: {
    position: 'absolute',
    top: -150,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  container: {
    width: '100%',
    maxWidth: 460,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  title: {
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '600',
  },
  subtitle: {
    maxWidth: 360,
    fontSize: 15,
    lineHeight: 23,
  },
  card: {
    padding: Spacing.four,
    borderWidth: 1,
    borderRadius: 24,
    shadowColor: '#7A5B00',
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  form: {
    gap: Spacing.three,
  },
  formError: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pressable: {
    width: '100%',
    borderRadius: 16,
  },
  primaryButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  primaryButtonPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.985 }],
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  arrowBadge: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  arrow: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingBottom: Spacing.two,
  },
});
