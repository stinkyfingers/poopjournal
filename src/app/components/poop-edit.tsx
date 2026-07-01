import { ErrorContext } from '@/context/error';
import { UserDataContext } from '@/context/userdata';
import { post, put } from '@/lib/api';
import type { Poop } from '@/types';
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

function roundToNearest15(date: Date): Date {
  const ms = 15 * 60 * 1000;
  return new Date(Math.round(date.getTime() / ms) * ms);
}

function NumberSelector({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.selectorRow}>
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
          <Pressable
            key={n}
            style={[styles.selectorBtn, value === n && styles.selectorBtnActive]}
            onPress={() => onChange(n)}
          >
            <Text style={[styles.selectorBtnText, value === n && styles.selectorBtnTextActive]}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function PoopEdit({ poop, setPoop }: { poop: Poop | undefined; setPoop: (p: Poop | undefined) => void }) {
  const [bristolScale, setBristolScale] = useState(poop?.bristol_scale ?? 4);
  const [urgency, setUrgency] = useState(poop?.urgency ?? 3);
  const [notes, setNotes] = useState(poop?.notes ?? '');
  const [tags, setTags] = useState<string[]>(poop?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [timestamp, setTimestamp] = useState(
    poop ? new Date(poop.timestamp) : roundToNearest15(new Date())
  );
  const { getToken } = useAuth();
  const { setError } = useContext(ErrorContext);
  const { onRefresh } = useContext(UserDataContext);

  useEffect(() => {
    if (!poop) {
      setBristolScale(4);
      setUrgency(3);
      setNotes('');
      setTags([]);
      setTimestamp(roundToNearest15(new Date()));
      return;
    }
    setBristolScale(poop.bristol_scale);
    setUrgency(poop.urgency);
    setNotes(poop.notes ?? '');
    setTags(poop.tags ?? []);
    setTimestamp(new Date(poop.timestamp));
  }, [poop]);

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
    setTagInput('');
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const resetForm = () => {
    setBristolScale(4);
    setUrgency(3);
    setNotes('');
    setTags([]);
    setTimestamp(roundToNearest15(new Date()));
  };

  const handleSave = () => {
    const draft: Poop = {
      id: poop?.id || '',
      user_id: '',
      bristol_scale: bristolScale,
      urgency,
      notes: notes || undefined,
      tags,
      timestamp,
    };
    const path = '/poop';
    const fn = poop?.id ? put : post;
    getToken()
      .then((token) => fn<Poop>(path, draft, token))
      .then(() => {
        onRefresh();
        setPoop(undefined);
        resetForm();
      })
      .catch((e) => {
        setError(e);
        console.log('ERR', e);
      });
  };

  const handleClear = () => {
    setPoop(undefined);
    resetForm();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <NumberSelector label="Bristol Scale" min={1} max={7} value={bristolScale} onChange={setBristolScale} />
      <NumberSelector label="Urgency" min={1} max={5} value={urgency} onChange={setUrgency} />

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
        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Any notes..."
          value={notes}
          onChangeText={setNotes}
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
  selectorRow: { flexDirection: 'row', gap: 8 },
  selectorBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E1E6',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F3',
  },
  selectorBtnActive: { backgroundColor: '#212225', borderColor: '#212225' },
  selectorBtnText: { fontSize: 15, color: '#60646C' },
  selectorBtnTextActive: { color: '#fff', fontWeight: '600' },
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
    flexDirection: 'row',
    justifyContent: 'space-between',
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
