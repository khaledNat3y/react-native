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
const STRENGTH_LABELS = ['Too short', 'Weak', 'Almost there', 'Good', 'Strong'];

type Field = 'name' | 'email' | 'password' | 'confirmPassword';
type FormValues = Record<Field, string>;
type FormErrors = Partial<Record<Field, string>>;

export type SignUpValues = {
    name: string;
    email: string;
    password: string;
};

type SignUpScreenProps = {
    /**
     * Called with validated values when the form is submitted.
     * Throw an error to show its message in the form.
     */
    onSignUp?: (values: SignUpValues) => Promise<void> | void;
    /** When provided, the "Sign in" link below the card becomes interactive. */
    onLogInPress?: () => void;
};

const EMPTY_VALUES: FormValues = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
};

function validate(values: FormValues): FormErrors {
    const errors: FormErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();

    if (!name) {
        errors.name = 'Please enter your full name.';
    } else if (name.length < 2) {
        errors.name = 'Your name must be at least 2 characters.';
    }

    if (!email) {
        errors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(email)) {
        errors.email = 'Enter a valid email address.';
    }

    if (!values.password) {
        errors.password = 'Please choose a password.';
    } else if (values.password.length < 8) {
        errors.password = 'Use at least 8 characters.';
    }

    if (!values.confirmPassword) {
        errors.confirmPassword = 'Please confirm your password.';
    } else if (values.confirmPassword !== values.password) {
        errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
}

function getPasswordScore(password: string) {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
}

function PasswordStrength({ password }: { password: string }) {
    const theme = useTheme();
    const score = getPasswordScore(password);
    const color = score >= 4 ? theme.success : score >= 2 ? theme.accent : theme.danger;

    return (
        <View style={styles.strength}>
            <View style={styles.strengthBars}>
                {[0, 1, 2, 3].map((index) => (
                    <View
                        key={index}
                        style={[
                            styles.strengthBar,
                            { backgroundColor: index < score ? color : theme.border },
                        ]}
                    />
                ))}
            </View>
            <ThemedText type="small" themeColor="textSecondary" style={styles.strengthLabel}>
                {STRENGTH_LABELS[score]}
            </ThemedText>
        </View>
    );
}

type GoldButtonProps = {
    label: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
};

function GoldButton({ label, onPress, loading = false, disabled = false }: GoldButtonProps) {
    const theme = useTheme();
    const isDisabled = disabled || loading;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isDisabled, busy: loading }}
            disabled={isDisabled}
            onPress={onPress}
            style={styles.pressable}>
            {({ pressed }) => (
                <LinearGradient
                    colors={[theme.accentGradientStart, theme.accentGradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.primaryButton,
                        loading && styles.primaryButtonLoading,
                        pressed && !isDisabled && styles.primaryButtonPressed,
                        disabled && styles.primaryButtonDisabled,
                    ]}>
                    {loading ? (
                        <ActivityIndicator color={theme.accentText} />
                    ) : (
                        <>
                            <ThemedText style={[styles.primaryButtonLabel, { color: theme.accentText }]}>
                                {label}
                            </ThemedText>
                            <View style={[styles.arrowBadge, { backgroundColor: INK_OVERLAY }]}>
                                <ThemedText style={[styles.arrow, { color: theme.accentText }]}>→</ThemedText>
                            </View>
                        </>
                    )}
                </LinearGradient>
            )}
        </Pressable>
    );
}

export default function SignUpScreen({ onSignUp, onLogInPress }: SignUpScreenProps) {
    const theme = useTheme();
    const insets = useSafeAreaInsets();

    const emailRef = useRef<TextInputInstance>(null);
    const passwordRef = useRef<TextInputInstance>(null);
    const confirmPasswordRef = useRef<TextInputInstance>(null);

    const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
    const [errors, setErrors] = useState<FormErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const updateField = (field: Field, value: string) => {
        setValues((current) => ({ ...current, [field]: value }));

        setErrors((current) => {
            if (!current[field]) return current;

            const next = { ...current };
            delete next[field];
            return next;
        });

        if (formError) setFormError(null);
    };

    const handleSubmit = async () => {
        if (submitting) return;

        const nextErrors = validate(values);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        setFormError(null);

        try {
            await onSignUp?.({
                name: values.name.trim(),
                email: values.email.trim().toLowerCase(),
                password: values.password,
            });
            setSubmitted(true);
        } catch (error) {
            setFormError(
                error instanceof Error ? error.message : 'Something went wrong. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setValues(EMPTY_VALUES);
        setErrors({});
        setFormError(null);
        setSubmitted(false);
    };

    const firstName = values.name.trim().split(/\s+/)[0] || 'friend';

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

    const goldGradient = [theme.accentGradientStart, theme.accentGradientEnd] as const;

    return (
        <KeyboardAvoidingView
            style={[styles.screen, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View pointerEvents="none" style={styles.decor}>
                <View style={[styles.halo, { backgroundColor: theme.accentSoft }]} />
                <View style={[styles.ring, { borderColor: theme.accentSoft }]} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.content, contentPadding, submitted && styles.contentCentered]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                {submitted ? (
                    <View style={styles.container}>
                        <View
                            style={[
                                styles.card,
                                styles.successCard,
                                { backgroundColor: theme.surface, borderColor: theme.border },
                            ]}>
                            <LinearGradient
                                colors={goldGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.successIcon}>
                                <ThemedText style={[styles.successCheck, { color: theme.accentText }]}>
                                    ✓
                                </ThemedText>
                            </LinearGradient>

                            <ThemedText
                                style={[styles.successTitle, { color: theme.text, fontFamily: Fonts.serif }]}>
                                You&apos;re all set.
                            </ThemedText>

                            <ThemedText style={[styles.successCopy, { color: theme.textSecondary }]}>
                                Welcome, {firstName}. Your profile is ready whenever you are.
                            </ThemedText>

                            <GoldButton label="Create another account" onPress={handleReset} />
                        </View>
                    </View>
                ) : (
                    <View style={styles.container}>
                        <View style={styles.header}>


                            <ThemedText
                                style={[styles.title, { color: theme.text, fontFamily: Fonts.serif }]}>
                                Create your profile
                                <ThemedText
                                    style={[
                                        styles.title,
                                        { color: theme.accentStrong, fontFamily: Fonts.serif },
                                    ]}>
                                    .
                                </ThemedText>
                            </ThemedText>

                            <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                                A few details, then you&apos;re in. It takes less than a minute.
                            </ThemedText>
                        </View>

                        <View
                            style={[
                                styles.card,
                                { backgroundColor: theme.surface, borderColor: theme.border },
                            ]}>
                            <View style={styles.form}>
                                <TextField
                                    label="Full name"
                                    placeholder="Khaled Nat3y"
                                    value={values.name}
                                    onChangeText={(text) => updateField('name', text)}
                                    error={errors.name}
                                    editable={!submitting}
                                    autoCapitalize="words"
                                    autoComplete="name"
                                    textContentType="name"
                                    returnKeyType="next"
                                    onSubmitEditing={() => emailRef.current?.focus()}
                                />

                                <TextField
                                    inputRef={emailRef}
                                    label="Email"
                                    placeholder="you@example.com"
                                    value={values.email}
                                    onChangeText={(text) => updateField('email', text)}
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

                                <View style={styles.fieldGroup}>
                                    <TextField
                                        inputRef={passwordRef}
                                        label="Password"
                                        placeholder="Create a password"
                                        value={values.password}
                                        onChangeText={(text) => updateField('password', text)}
                                        error={errors.password}
                                        hint={
                                            values.password ? undefined : 'Use 8+ characters with a number or symbol.'
                                        }
                                        secure
                                        editable={!submitting}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        autoComplete="new-password"
                                        textContentType="newPassword"
                                        returnKeyType="next"
                                        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                                    />

                                    {values.password ? <PasswordStrength password={values.password} /> : null}
                                </View>

                                <TextField
                                    inputRef={confirmPasswordRef}
                                    label="Confirm password"
                                    placeholder="Repeat your password"
                                    value={values.confirmPassword}
                                    onChangeText={(text) => updateField('confirmPassword', text)}
                                    error={errors.confirmPassword}
                                    secure
                                    editable={!submitting}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="new-password"
                                    textContentType="newPassword"
                                    returnKeyType="done"
                                    onSubmitEditing={handleSubmit}
                                />

                                {formError ? (
                                    <View
                                        accessibilityRole="alert"
                                        accessibilityLiveRegion="polite"
                                        style={[styles.formError, { backgroundColor: theme.dangerSoft }]}>
                                        <ThemedText type="small" style={{ color: theme.danger }}>
                                            {formError}
                                        </ThemedText>
                                    </View>
                                ) : null}

                                <GoldButton label="Create account" onPress={handleSubmit} loading={submitting} />

                                <View style={styles.noteRow}>
                                    <View style={[styles.noteDot, { backgroundColor: theme.accent }]} />
                                    <ThemedText type="small" themeColor="textSecondary">
                                        No spam. Your details stay private.
                                    </ThemedText>
                                </View>
                            </View>
                        </View>

                        <View style={styles.footer}>
                            <ThemedText type="small" themeColor="textSecondary">
                                Already have an account?
                            </ThemedText>

                            {onLogInPress ? (
                                <Pressable
                                    accessibilityRole="link"
                                    onPress={onLogInPress}
                                    hitSlop={8}
                                    style={({ pressed }) => pressed && styles.pressed}>
                                    <ThemedText type="smallBold" style={{ color: theme.accentStrong }}>
                                        Sign in
                                    </ThemedText>
                                </Pressable>
                            ) : (
                                <ThemedText type="smallBold" style={{ color: theme.accentStrong }}>
                                    Sign in
                                </ThemedText>
                            )}
                        </View>
                    </View>
                )}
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
    ring: {
        position: 'absolute',
        top: 100,
        right: -70,
        width: 190,
        height: 190,
        borderRadius: 95,
        borderWidth: 1.5,
    },
    content: {
        flexGrow: 1,
        alignItems: 'center',
        paddingHorizontal: Spacing.four,
    },
    contentCentered: {
        justifyContent: 'center',
    },
    container: {
        width: '100%',
        maxWidth: 460,
        gap: Spacing.four,
    },
    header: {
        gap: Spacing.two,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.two,
        marginBottom: Spacing.three,
    },
    logo: {
        width: 42,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 13,
    },
    logoLetter: {
        fontSize: 23,
        lineHeight: 28,
        fontWeight: '700',
    },
    brandName: {
        fontSize: 11,
        lineHeight: 16,
        fontWeight: '700',
        letterSpacing: 3,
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
    fieldGroup: {
        gap: Spacing.one,
    },
    strength: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.two,
        paddingTop: 2,
    },
    strengthBars: {
        flex: 1,
        flexDirection: 'row',
        gap: Spacing.one,
    },
    strengthBar: {
        flex: 1,
        height: 4,
        borderRadius: 2,
    },
    strengthLabel: {
        minWidth: 70,
        fontSize: 12,
        lineHeight: 16,
        textAlign: 'right',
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
        shadowColor: '#A87B12',
        shadowOpacity: 0.28,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: 4,
    },
    primaryButtonLoading: {
        justifyContent: 'center',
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
    noteRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.one,
    },
    noteDot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        marginTop: 1,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.one,
        paddingBottom: Spacing.two,
    },
    successCard: {
        alignItems: 'center',
        gap: Spacing.three,
        paddingHorizontal: Spacing.four,
        paddingVertical: Spacing.six,
    },
    successIcon: {
        width: 76,
        height: 76,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 38,
        marginBottom: Spacing.two,
    },
    successCheck: {
        fontSize: 34,
        lineHeight: 40,
        fontWeight: '700',
    },
    successTitle: {
        fontSize: 34,
        lineHeight: 40,
        fontWeight: '600',
        textAlign: 'center',
    },
    successCopy: {
        maxWidth: 300,
        fontSize: 15,
        lineHeight: 23,
        textAlign: 'center',
    },
    pressed: {
        opacity: 0.7,
    },
});
