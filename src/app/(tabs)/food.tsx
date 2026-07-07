import FoodEdit from '@/app/components/food-edit';
import { dateOptions } from '@/constants/datetime';
import { UserDataContext } from '@/context/userdata';
import type { Food as FoodType } from '@/types';
import { useContext, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

function FoodItem({ item, onPress }: { item: FoodType; onPress: (f: FoodType) => void }) {
  return (
    <Pressable onPress={() => onPress(item)} key={item.id}>
      <View style={styles.item}>
        <View style={styles.itemHeader}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleString(undefined, dateOptions)}
          </Text>
        </View>
        {item.description && (
          <Text style={styles.description}>{item.description}</Text>
        )}
        {item.tags && item.tags.length > 0 && (
          <View style={styles.tags}>
            {item.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function Food() {
  const { foods } = useContext(UserDataContext);
  const [food, setFood] = useState<FoodType | undefined>(undefined);

  return (
    <View style={styles.container}>
      <FoodEdit key={food?.id ?? 'new'} food={food} setFood={setFood} />
      <FlatList
        data={foods}
        keyExtractor={(item, index) => item.id || String(index)}
        renderItem={({ item }) => <FoodItem item={item} onPress={setFood} />}
        contentContainerStyle={foods.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No food logged yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  list: { padding: 6, gap: 6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#999' },
  item: {
    backgroundColor: '#F0F0F3',
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: 16, fontWeight: '600' },
  timestamp: { fontSize: 12, color: '#60646C' },
  description: { fontSize: 14, color: '#60646C' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: '#E0E1E6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { fontSize: 12, color: '#60646C' },
});
