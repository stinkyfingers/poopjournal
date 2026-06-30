import { useAuth } from '@clerk/clerk-expo';
import { Redirect, Tabs } from 'expo-router';

export default function TabsLayout() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/sign-in" />;

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="poop" options={{ title: 'Poop' }} />
      <Tabs.Screen name="food" options={{ title: 'Food' }} />
    </Tabs>
  );
}
