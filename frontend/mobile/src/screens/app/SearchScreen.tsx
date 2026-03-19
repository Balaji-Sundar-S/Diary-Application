import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList,
  TouchableOpacity, StyleSheet, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { entryService } from '../../services/entryService';
import { DiaryEntry } from '../../types';
import { COLORS, MOODS } from '../../constants';

export default function SearchScreen({ navigation }: any) {
  const [query, setQuery]       = useState('');
  const [results, setResults]   = useState<DiaryEntry[]>([]);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      setLoading(true);
      setSearched(true);
      const data = await entryService.searchEntries(query.trim());
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const getMoodEmoji = (mood?: string) =>
    MOODS.find(m => m.value === mood)?.emoji || '📝';

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={COLORS.textLight} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your entries..."
          placeholderTextColor={COLORS.textLight}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
            <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {!loading && (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('EntryDetail', { entryId: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
                <Text style={styles.cardDate}>{formatDate(item.entryDate)}</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            searched ? (
              <View style={styles.center}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyText}>No entries found</Text>
                <Text style={styles.emptySubtext}>Try a different keyword</Text>
              </View>
            ) : (
              <View style={styles.center}>
                <Text style={styles.emptyEmoji}>📖</Text>
                <Text style={styles.emptyText}>Search your diary</Text>
                <Text style={styles.emptySubtext}>Type a keyword and press search</Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  header:      {
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  searchBox:   {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, margin: 16, borderRadius: 12,
    paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border
  },
  searchIcon:  { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 16, color: COLORS.text },
  center:      { alignItems: 'center', marginTop: 60 },
  list:        { paddingHorizontal: 16, paddingBottom: 40 },
  card:        {
    backgroundColor: COLORS.surface, borderRadius: 12,
    padding: 16, marginBottom: 10, elevation: 1
  },
  cardHeader:  { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  moodEmoji:   { fontSize: 18 },
  cardDate:    { fontSize: 13, color: COLORS.textLight },
  cardTitle:   { fontSize: 16, fontWeight: '600', color: COLORS.text },
  emptyEmoji:  { fontSize: 48, marginBottom: 12 },
  emptyText:   { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  emptySubtext: { fontSize: 14, color: COLORS.textLight },
});