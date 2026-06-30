import { UserDataContext } from '@/context/userdata';
import { Poop as PoopType } from '@/types';
import { useContext } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

function PoopItem({ item }: { item: PoopType }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.name}>{item.bristol_scale}</Text>
        <Text style={styles.name}>{item.urgency}</Text>
        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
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
  );
}

export default function Poop() {
  const { poops } = useContext(UserDataContext);

  return (
    <FlatList
      data={poops}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PoopItem item={item} />}
      contentContainerStyle={poops.length === 0 ? styles.empty : styles.list}
      ListEmptyComponent={<Text style={styles.emptyText}>No poop logged yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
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
