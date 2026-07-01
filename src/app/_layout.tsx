import { ErrorProvider } from '@/context/error';
import { UserDataProvider } from '@/context/userdata';
import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { DarkTheme, DefaultTheme, Slot, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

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
        <UserDataProvider>
          <Slot />
        </UserDataProvider>
      </ErrorProvider>
    </ThemeProvider>
  );
}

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
