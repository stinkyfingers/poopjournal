import { ErrorProvider } from '@/context/error';
import { UserDataProvider } from '@/context/userdata';
import { ClerkProvider } from '@clerk/clerk-expo';
import { DarkTheme, DefaultTheme, Slot, ThemeProvider } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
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

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache}
    >
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <ErrorProvider>
          <UserDataProvider>
            <Slot />
          </UserDataProvider>
        </ErrorProvider>
      </ThemeProvider>
    </ClerkProvider>
  );
}
