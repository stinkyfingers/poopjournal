import { ErrorContext, ErrorProvider } from '@/context/error';
import { UserDataProvider } from '@/context/userdata';
import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { DarkTheme, DefaultTheme, Slot, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useContext, useEffect } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

const tokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    return SecureStore.setItemAsync(key, value);
  },
};

function ErrorBanner() {
  const { err, setError } = useContext(ErrorContext);
  if (!err) return null;
  return (
    <Pressable style={styles.errorBanner} onPress={() => setError(undefined)}>
      <Text style={styles.errorText}>{err.message}</Text>
      <Text style={styles.errorDismiss}>✕</Text>
    </Pressable>
  );
}

function AppLayout() {
  const { isSignedIn, isLoaded } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (!isLoaded) return;
    const onSignIn = segments[0] === 'sign-in';
    if (isSignedIn && onSignIn) router.replace('/');
    else if (!isSignedIn && !onSignIn) router.replace('/sign-in');
  }, [isSignedIn, isLoaded, segments]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <ErrorProvider>
        <ErrorBanner />
        <UserDataProvider>
          <Slot />
        </UserDataProvider>
      </ErrorProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    position: 'absolute',
    bottom: 32,
    left: 16,
    right: 16,
    backgroundColor: '#C0392B',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 999,
  },
  errorText: { color: '#fff', flex: 1, fontSize: 14 },
  errorDismiss: { color: '#fff', fontWeight: '700', marginLeft: 12 },
});

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache}
    >
      <AppLayout />
    </ClerkProvider>
  );
}
