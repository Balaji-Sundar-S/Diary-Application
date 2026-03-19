import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { entryService } from '../../services/entryService';
import { DiaryEntry, CalendarDay } from '../../types';
import { COLORS, MOODS } from '../../constants';

export default function CalendarScreen({ navigation }: any) {
  const today = new Date();
  const [year, setYear]           = useState(today.getFullYear());
  const [month, setMonth]         = useState(today.getMonth() + 1);
  const [markedDates, setMarkedDates] = useState<any>({});
  const [dayEntries, setDayEntries]   = useState<DiaryEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading]     = useState(true);

  const loadCalendar = async (y: number, m: number) => {
    try {
      setLoading(true);
      const data: CalendarDay[] = await entryService.getCalendarData(y, m);
      const marks: any = {};
      data.forEach(d => {
        marks[d.date] = {
          marked: true,
          dotColor: COLORS.primary,
          activeOpacity: 0.7
        };
      });
      setMarkedDates(marks);
    } catch {
      Alert.alert('Error', 'Failed to load calendar data.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadCalendar(year, month); }, [year, month]));

  const handleDayPress = async (day: any) => {
    setSelectedDate(day.dateString);
    try {
      const result = await entryService.getEntries({
        from: day.dateString,
        to: day.dateString
      });
      setDayEntries(result.items);
    } catch {
      setDayEntries([]);
    }
  };

  const handleMonthChange = (m: any) => {
    setYear(m.year);
    setMonth(m.month);
    setSelectedDate('');
    setDayEntries([]);
  };

  const getMoodEmoji = (mood?: string) =>
    MOODS.find(m => m.value === mood)?.emoji || '📝';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar</Text>
      </View>

      <Calendar
        onDayPress={handleDayPress}
        onMonthChange={handleMonthChange}
        markedDates={{
          ...markedDates,
          ...(selectedDate ? {
            [selectedDate]: {
              ...markedDates[selectedDate],
              selected: true,
              selectedColor: COLORS.primary,
            }
          } : {})
        }}
        theme={{
          backgroundColor: COLORS.surface,
          calendarBackground: COLORS.surface,
          textSectionTitleColor: COLORS.textLight,
          selectedDayBackgroundColor: COLORS.primary,
          selectedDayTextColor: '#fff',
          todayTextColor: COLORS.primary,
          dayTextColor: COLORS.text,
          dotColor: COLORS.primary,
          arrowColor: COLORS.primary,
          monthTextColor: COLORS.text,
          textDayFontWeight: '500',
          textMonthFontWeight: '700',
        }}
      />

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      )}

      {selectedDate && dayEntries.length > 0 && (
        <FlatList
          data={dayEntries}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('EntryDetail', { entryId: item.id })}
            >
              <Text style={styles.cardEmoji}>{getMoodEmoji(item.mood)}</Text>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardArrow}>›</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {selectedDate && dayEntries.length === 0 && !loading && (
        <View style={styles.noEntry}>
          <Text style={styles.noEntryText}>No entries on this day</Text>
          <TouchableOpacity
            style={styles.writeBtn}
            onPress={() => navigation.navigate('EntryEditor', { mode: 'create' })}
          >
            <Text style={styles.writeBtnText}>Write an entry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  header:       {
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border
  },
  headerTitle:  { fontSize: 22, fontWeight: '700', color: COLORS.text },
  loadingRow:   { padding: 16, alignItems: 'center' },
  list:         { padding: 16 },
  card:         {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: 12,
    padding: 14, marginBottom: 8, elevation: 1
  },
  cardEmoji:    { fontSize: 20, marginRight: 12 },
  cardTitle:    { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  cardArrow:    { fontSize: 20, color: COLORS.textLight },
  noEntry:      { alignItems: 'center', padding: 32 },
  noEntryText:  { fontSize: 15, color: COLORS.textLight, marginBottom: 16 },
  writeBtn:     {
    backgroundColor: COLORS.primary, paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20
  },
  writeBtnText: { color: '#fff', fontWeight: '700' },
});