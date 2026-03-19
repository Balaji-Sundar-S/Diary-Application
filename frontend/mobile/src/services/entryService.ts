import apiClient from './apiClient';
import {
  DiaryEntry, PagedResult,
  CalendarDay, CreateEntryRequest
} from '../types';

export const entryService = {
  async getEntries(params?: {
    page?: number;
    pageSize?: number;
    mood?: string;
    from?: string;
    to?: string;
  }): Promise<PagedResult<DiaryEntry>> {
    const response = await apiClient.get('/entries', { params });
    return response.data;
  },

  async getEntryById(id: string): Promise<DiaryEntry> {
    const response = await apiClient.get(`/entries/${id}`);
    return response.data;
  },

  async createEntry(data: CreateEntryRequest): Promise<string> {
    const response = await apiClient.post('/entries', data);
    return response.data.id;
  },

  async updateEntry(id: string, data: CreateEntryRequest): Promise<void> {
    await apiClient.put(`/entries/${id}`, data);
  },

  async deleteEntry(id: string): Promise<void> {
    await apiClient.delete(`/entries/${id}`);
  },

  async getCalendarData(year: number, month: number): Promise<CalendarDay[]> {
    const response = await apiClient.get('/entries/calendar', {
      params: { year, month }
    });
    return response.data;
  },

  async searchEntries(q: string): Promise<DiaryEntry[]> {
    const response = await apiClient.get('/entries/search', { params: { q } });
    return response.data;
  },
};