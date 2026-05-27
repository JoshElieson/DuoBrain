import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GoogleIcon } from '@/components/GoogleIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AUTH_BACKGROUND = '#FFFFFF';
const AUTH_FOREGROUND = '#000000';
const AUTH_BORDER = '#000000';
const AUTH_MUTED = '#6B6B6B';
const FORM_MAX_WIDTH = 360;

const serifFamily = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});

const sansFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
});

function OrDivider() {
  return (
    <View style={styles.orRow} accessibilityRole="text" accessibilityLabel="or">
      <View style={styles.orLine} />
      <Text style={styles.orText}>or</Text>
      <View style={styles.orLine} />
    </View>
  );
}

interface SocialButtonProps {
  label: string;
  icon: ReactNode;
  onPress?: () => void;
}

function SocialButton({ label, icon, onPress }: SocialButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.socialButton, pressed && styles.buttonPressed]}
    >
      <View style={styles.socialIcon}>{icon}</View>
      <Text style={styles.socialButtonText}>{label}</Text>
    </Pressable>
  );
}

function LegalNotice() {
  return (
    <Text style={styles.legal}>
      By continuing, you agree to the{' '}
      <Text style={styles.legalLink} accessibilityRole="link">
        Terms of Sale
      </Text>
      ,{' '}
      <Text style={styles.legalLink} accessibilityRole="link">
        Terms of Service
      </Text>
      , and{' '}
      <Text style={styles.legalLink} accessibilityRole="link">
        Privacy Policy
      </Text>
      .
    </Text>
  );
}

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <Text style={styles.title}>Log in or create an account</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder=""
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              style={styles.input}
              accessibilityLabel="Email address"
            />
          </View>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.continueButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </Pressable>

          <OrDivider />

          <LegalNotice />

          <View style={styles.socialList}>
            <SocialButton
              label="Continue with Google"
              icon={<GoogleIcon size={20} />}
            />
            <SocialButton
              label="Continue with Apple"
              icon={<Ionicons name="logo-apple" size={22} color={AUTH_FOREGROUND} />}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AUTH_BACKGROUND,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  form: {
    width: '100%',
    maxWidth: FORM_MAX_WIDTH,
    alignSelf: 'center',
    gap: 20,
  },
  title: {
    fontFamily: serifFamily,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    color: AUTH_FOREGROUND,
    textAlign: 'center',
    marginBottom: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: sansFamily,
    fontSize: 14,
    lineHeight: 18,
    color: AUTH_FOREGROUND,
    fontWeight: '700',
  },
  input: {
    fontFamily: sansFamily,
    fontSize: 16,
    lineHeight: 22,
    color: AUTH_FOREGROUND,
    backgroundColor: AUTH_BACKGROUND,
    borderWidth: 1,
    borderColor: AUTH_BORDER,
    borderRadius: 0,
    paddingHorizontal: 14,
    paddingVertical: Platform.select({ ios: 14, default: 12 }),
    minHeight: 48,
  },
  continueButton: {
    minHeight: 48,
    backgroundColor: AUTH_FOREGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  continueButtonText: {
    fontFamily: sansFamily,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    color: AUTH_BACKGROUND,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  orLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: AUTH_MUTED,
  },
  orText: {
    fontFamily: sansFamily,
    fontSize: 14,
    lineHeight: 18,
    color: AUTH_FOREGROUND,
  },
  legal: {
    fontFamily: sansFamily,
    fontSize: 12,
    lineHeight: 18,
    color: AUTH_FOREGROUND,
    textAlign: 'center',
  },
  legalLink: {
    textDecorationLine: 'underline',
  },
  socialList: {
    gap: 12,
    marginTop: 4,
  },
  socialButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: AUTH_BACKGROUND,
    borderWidth: 1,
    borderColor: AUTH_BORDER,
    paddingHorizontal: 16,
  },
  socialIcon: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialButtonText: {
    fontFamily: sansFamily,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '400',
    color: AUTH_FOREGROUND,
  },
});
