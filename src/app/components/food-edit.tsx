import { ErrorContext } from '@/context/error';
import { UserDataContext } from '@/context/userdata';
import { post, put } from '@/lib/api';
import type { Food } from '@/types';
import { useAuth } from '@clerk/clerk-expo';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useContext, useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type FoodDraft = Omit<Food, 'id' | 'user_id'>;

type Props = {
  food?: Food;
};

function roundToNearest15(date: Date): Date {
  const ms = 15 * 60 * 1000;
  return new Date(Math.round(date.getTime() / ms) * ms);
}

export default function FoodEdit({ food, setFood }: { food: Food | undefined, setFood: (food: Food | undefined) => void }) {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [timestamp, setTimestamp] = useState(
    food ? new Date(food.timestamp) : roundToNearest15(new Date())
  );
  const { getToken } = useAuth();
  const { setError } = useContext(ErrorContext);
  const { onRefresh } = useContext(UserDataContext);

  useEffect(() => {
    if (!food) {
      setName('');
      setDescription('');
      setTags([]);
      setTimestamp(roundToNearest15(new Date()));
      return
    };
    setName(food.name);
    setDescription(food.description || '');
    setTags(food.tags || []);
    setTimestamp(new Date(food.timestamp));
  }, [food]);

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
    setTagInput('');
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const resetForm = () => {
    setName('');
    setDescription('');
    setTags([]);
    setTimestamp(roundToNearest15(new Date()));
  };

  const handleSave = () => {
    const draft: Food = {
      id: food?.id || '',
      user_id: '', //TODO
      name,
      description: description || undefined,
      tags,
      timestamp,
    };
    const path = '/food';
    const fn = food?.id ? put : post;
    getToken()
      .then((token) => fn<Food>(path, draft, token))
      .then(() => {
        onRefresh()
        setFood(undefined);
        resetForm();
      })
      .catch((e) => {
        setError(e)
        console.log('food err', e) //TODO
    });
  };

  const handleClear = () => {
    setFood(undefined);
    resetForm();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.field}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="What did you eat?"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Time</Text>
        <DateTimePicker
          value={timestamp}
          mode="datetime"
          minuteInterval={15}
          onValueChange={(_, date) => setTimestamp(date)}
          style={styles.datePicker}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Tags</Text>
        <View style={styles.tagInputRow}>
          <TextInput
            style={styles.tagInput}
            placeholder="Add tag"
            value={tagInput}
            onChangeText={setTagInput}
            onSubmitEditing={addTag}
            returnKeyType="done"
          />
          <Pressable style={styles.addTagBtn} onPress={addTag}>
            <Text style={styles.addTagBtnText}>Add</Text>
          </Pressable>
        </View>
        {tags.length > 0 && (
          <View style={styles.tags}>
            {tags.map((tag, i) => (
              <Pressable key={`${i}-${tag}`} style={styles.tag} onPress={() => removeTag(tag)}>
                <Text style={styles.tagText}>{tag} ×</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Any details..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.controls}>
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>
        <Pressable style={styles.clearBtn} onPress={handleClear}>
          <Text style={styles.saveBtnText}>Clear</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 20 },
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#60646C' },
  input: {
    borderWidth: 1,
    borderColor: '#E0E1E6',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#F0F0F3',
  },
  datePicker: { alignSelf: 'flex-start' },
  tagInputRow: { flexDirection: 'row', gap: 8 },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E1E6',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#F0F0F3',
  },
  addTagBtn: {
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: '#F0F0F3',
    borderWidth: 1,
    borderColor: '#E0E1E6',
  },
  addTagBtnText: { fontWeight: '600', color: '#60646C' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: '#E0E1E6',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 13, color: '#60646C' },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E0E1E6',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#F0F0F3',
    minHeight: 96,
  },
  controls: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  saveBtn: {
    backgroundColor: '#212225',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    width: '45%',
  },
  clearBtn: {
    backgroundColor: '#60646C',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    width: '45%',
  },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
