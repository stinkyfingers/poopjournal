import { useAuth } from '@clerk/clerk-expo';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const { signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text>Home</Text>
      <Pressable style={styles.button} onPress={() => signOut()}>
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  button: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonText: { color: '#60646C' },
});
