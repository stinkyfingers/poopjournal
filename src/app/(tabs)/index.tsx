import { UserDataContext } from '@/context/userdata';
import { Alert } from '@/types';
import { useAuth } from '@clerk/clerk-expo';
import { useContext, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const [alerts, setAlerts] = useState<Alert>();
  const { signOut } = useAuth();
  const { foods, poops } = useContext(UserDataContext);
  useEffect(() => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if (foods.length > 0 && foods.every((food) => new Date(food.timestamp) < yesterday)) {
      setAlerts((prev) => ({ food: 'You have not logged any food today.', poop: prev?.poop || '' }));
    }
    if (poops.length > 0 && poops.every((poop) => new Date(poop.timestamp) < yesterday)) {
      setAlerts((prev) => ({ food: prev?.food || '', poop: 'You have not logged any poop today.' }));
    }
  }, [foods, poops]);

  return (
    <View style={styles.container}>
      <Text>Home</Text>
      {alerts && (
        <>
          {alerts.food && (
            <Text style={styles.alertText}>{alerts.food}</Text>
          )}
          {alerts.poop && (
            <Text style={styles.alertText}>{alerts.poop}</Text>
          )}
        </>
      )}
      <Pressable style={styles.button} onPress={() => signOut()}>
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  alertText: { color: '#FF0000' },
  button: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonText: { color: '#60646C' },
});
