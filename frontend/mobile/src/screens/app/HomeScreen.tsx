import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator, Alert, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { entryService } from '../../services/entryService';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { DiaryEntry } from '../../types';
import { COLORS, MOODS } from '../../constants';


export default function HomeScreen({ navigation }: any) {
  const [entries, setEntries]     = useState<DiaryEntry[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal]         = useState(0);
  const { user, logout }          = useAuthStore();

  const loadEntries = async () => {
    try {
      const result = await entryService.getEntries({ page: 1, pageSize: 20 });
      setEntries(result.items);
      setTotal(result.total);
    } catch (error) {
      Alert.alert('Error', 'Failed to load entries.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Reload when screen comes into focus (after creating/editing)
  useFocusEffect(useCallback(() => { loadEntries(); }, []));

  const handleLogout = async () => {
  const confirmed = Platform.OS === 'web'
    ? window.confirm('Are you sure you want to logout?')
    : await new Promise<boolean>((resolve) => {
        Alert.alert(
          'Logout',
          'Are you sure you want to logout?',
          [
            { text: 'Cancel',  style: 'cancel',      onPress: () => resolve(false) },
            { text: 'Logout',  style: 'destructive',  onPress: () => resolve(true)  }
          ]
        );
      });

  if (confirmed) {
    await authService.logout();
    logout();
  }
};

  const getMoodEmoji = (mood?: string) => {
    return MOODS.find(m => m.value === mood)?.emoji || '📝';
  };

  const getMoodColor = (mood?: string) => {
    return COLORS[mood as keyof typeof COLORS] || COLORS.textLight;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  const renderEntry = ({ item }: { item: DiaryEntry }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('EntryDetail', { entryId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDate}>{formatDate(item.entryDate)}</Text>
          {item.mood && (
            <Text style={[styles.cardMood, { color: getMoodColor(item.mood) }]}>
              {item.mood}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
      </View>
      <Text style={styles.cardTitle}>{item.title}</Text>
      {item.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {item.tags.map(tag => (
            <View key={tag.id} style={[styles.tag, { backgroundColor: tag.colorHex + '22' }]}>
              <Text style={[styles.tagText, { color: tag.colorHex }]}>{tag.name}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.fullName?.split(' ')[0]} 👋</Text>
          <Text style={styles.count}>{total} {total === 1 ? 'entry' : 'entries'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.textLight} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadEntries(); }}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📔</Text>
            <Text style={styles.emptyText}>No entries yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to write your first entry</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('EntryEditor', { mode: 'create' })}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:       {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  greeting:     { fontSize: 22, fontWeight: '700', color: COLORS.text },
  count:        { fontSize: 14, color: COLORS.textLight, marginTop: 2 },
  logoutBtn:    { padding: 8 },
  list:         { padding: 16, paddingBottom: 100 },
  card:         {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 16,
    marginBottom: 12, elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }
  },
  cardHeader:   { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  moodEmoji:    { fontSize: 24, marginRight: 10 },
  cardMeta:     { flex: 1 },
  cardDate:     { fontSize: 13, color: COLORS.textLight },
  cardMood:     { fontSize: 12, fontWeight: '600', marginTop: 2, textTransform: 'capitalize' },
  cardTitle:    { fontSize: 16, fontWeight: '600', color: COLORS.text },
  tagsRow:      { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  tag:          { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  tagText:      { fontSize: 12, fontWeight: '500' },
  empty:        { alignItems: 'center', marginTop: 80 },
  emptyEmoji:   { fontSize: 64, marginBottom: 16 },
  emptyText:    { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: COLORS.textLight, textAlign: 'center' },
  fab:          {
    position: 'absolute', bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    elevation: 6,
    shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }
  },
});