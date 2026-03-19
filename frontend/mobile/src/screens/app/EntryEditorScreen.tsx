import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { entryService } from '../../services/entryService';
import { COLORS, MOODS } from '../../constants';

export default function EntryEditorScreen({ route, navigation }: any) {
  const { mode, entry } = route.params;
  const isEdit = mode === 'edit';

  const [title, setTitle]     = useState(isEdit ? entry.title : '');
  const [content, setContent] = useState(isEdit ? entry.content : '');
  const [mood, setMood]       = useState(isEdit ? entry.mood : '');
  const [date, setDate]       = useState(
    isEdit ? entry.entryDate : new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title.');
      return;
    }
    if (!content.trim()) {
      Alert.alert('Error', 'Please write something in your entry.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        title: title.trim(),
        content: content.trim(),
        entryDate: date,
        mood: mood || undefined,
        tagIds: []
      };

      if (isEdit) {
        await entryService.updateEntry(entry.id, payload);
      } else {
        await entryService.createEntry(payload);
      }

      navigation.goBack();
    } catch (error: any) {
      const errors = error.response?.data?.errors;
      const message = Array.isArray(errors)
        ? errors.join('\n')
        : error.response?.data?.title || 'Failed to save entry.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Entry' : 'New Entry'}</Text>
        <TouchableOpacity
          style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.saveBtnText}>Save</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.dateText}>{date}</Text>

        <TextInput
          style={styles.titleInput}
          placeholder="Entry title..."
          placeholderTextColor={COLORS.textLight}
          value={title}
          onChangeText={setTitle}
          maxLength={200}
        />

        <Text style={styles.sectionLabel}>How are you feeling?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll}>
          {MOODS.map((m) => (
            <TouchableOpacity
              key={m.value}
              style={[styles.moodChip, mood === m.value && styles.moodChipSelected]}
              onPress={() => setMood(mood === m.value ? '' : m.value)}
            >
              <Text style={styles.moodChipEmoji}>{m.emoji}</Text>
              <Text style={[
                styles.moodChipLabel,
                mood === m.value && styles.moodChipLabelSelected
              ]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>Write your thoughts</Text>
        <TextInput
          style={styles.contentInput}
          placeholder="What's on your mind today..."
          placeholderTextColor={COLORS.textLight}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          maxLength={50000}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: COLORS.background },
  header:               {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  backBtn:              { padding: 8 },
  headerTitle:          { fontSize: 17, fontWeight: '600', color: COLORS.text },
  saveBtn:              {
    backgroundColor: COLORS.primary, paddingHorizontal: 18,
    paddingVertical: 8, borderRadius: 20
  },
  saveBtnDisabled:      { opacity: 0.7 },
  saveBtnText:          { color: '#fff', fontWeight: '700', fontSize: 14 },
  scroll:               { flex: 1 },
  content:              { padding: 20, paddingBottom: 60 },
  dateText:             { fontSize: 13, color: COLORS.textLight, marginBottom: 12 },
  titleInput:           {
    fontSize: 22, fontWeight: '700', color: COLORS.text,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    paddingBottom: 12, marginBottom: 24
  },
  sectionLabel:         { fontSize: 13, fontWeight: '600', color: COLORS.textLight, marginBottom: 10 },
  moodScroll:           { marginBottom: 24 },
  moodChip:             {
    alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border,
    marginRight: 10, backgroundColor: COLORS.surface
  },
  moodChipSelected:     { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '15' },
  moodChipEmoji:        { fontSize: 22, marginBottom: 4 },
  moodChipLabel:        { fontSize: 11, color: COLORS.textLight, fontWeight: '500' },
  moodChipLabelSelected: { color: COLORS.primary },
  contentInput:         {
    fontSize: 17, color: COLORS.text, lineHeight: 28,
    minHeight: 300, backgroundColor: COLORS.surface,
    borderRadius: 12, padding: 16
  },
});