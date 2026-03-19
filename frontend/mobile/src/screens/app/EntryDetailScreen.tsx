import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { entryService } from '../../services/entryService';
import { DiaryEntry } from '../../types';
import { COLORS, MOODS } from '../../constants';

export default function EntryDetailScreen({ route, navigation }: any) {
  const { entryId } = route.params;
  const [entry, setEntry]   = useState<DiaryEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEntry();
  }, []);

  const loadEntry = async () => {
    try {
      const data = await entryService.getEntryById(entryId);
      setEntry(data);
    } catch {
      Alert.alert('Error', 'Failed to load entry.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try {
              await entryService.deleteEntry(entryId);
              navigation.goBack();
            } catch {
              Alert.alert('Error', 'Failed to delete entry.');
            }
          }
        }
      ]
    );
  };

  const getMoodEmoji = (mood?: string) =>
    MOODS.find(m => m.value === mood)?.emoji || '📝';

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric',
      month: 'long', year: 'numeric'
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!entry) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('EntryEditor', { mode: 'edit', entry })}
          >
            <Ionicons name="create-outline" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.date}>{formatDate(entry.entryDate)}</Text>

        {entry.mood && (
          <View style={styles.moodRow}>
            <Text style={styles.moodEmoji}>{getMoodEmoji(entry.mood)}</Text>
            <Text style={styles.moodText}>{entry.mood}</Text>
          </View>
        )}

        <Text style={styles.title}>{entry.title}</Text>

        <View style={styles.divider} />

        <Text style={styles.contentText}>{entry.content}</Text>

        {entry.tags && entry.tags.length > 0 && (
          <View style={styles.tagsSection}>
            <Text style={styles.tagsLabel}>Tags</Text>
            <View style={styles.tagsRow}>
              {entry.tags.map(tag => (
                <View key={tag.id} style={[styles.tag, { backgroundColor: tag.colorHex + '22' }]}>
                  <Text style={[styles.tagText, { color: tag.colorHex }]}>{tag.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:      {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  backBtn:      { padding: 8 },
  headerActions: { flexDirection: 'row', gap: 8 },
  actionBtn:    { padding: 8 },
  scroll:       { flex: 1 },
  content:      { padding: 24, paddingBottom: 60 },
  date:         { fontSize: 14, color: COLORS.textLight, marginBottom: 12 },
  moodRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  moodEmoji:    { fontSize: 24 },
  moodText:     { fontSize: 14, color: COLORS.textLight, textTransform: 'capitalize', fontWeight: '500' },
  title:        { fontSize: 24, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  divider:      { height: 1, backgroundColor: COLORS.border, marginBottom: 20 },
  contentText:  { fontSize: 17, color: COLORS.text, lineHeight: 28 },
  tagsSection:  { marginTop: 32 },
  tagsLabel:    { fontSize: 13, fontWeight: '600', color: COLORS.textLight, marginBottom: 8 },
  tagsRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag:          { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  tagText:      { fontSize: 13, fontWeight: '500' },
});