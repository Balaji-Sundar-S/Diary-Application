export interface User {
  userId: string;
  email: string;
  fullName: string;
  accessToken: string;
  refreshToken: string;
}

export interface DiaryEntry {
  id: string;
  title: string;
  content?: string;
  mood?: string;
  entryDate: string;
  createdAt: string;
  updatedAt?: string;
  tags: Tag[];
  attachments?: Attachment[];
}

export interface Tag {
  id: string;
  name: string;
  colorHex: string;
}

export interface Attachment {
  id: string;
  type: string;
  storageUrl: string;
  fileName: string;
  fileSizeBytes: number;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface CalendarDay {
  date: string;
  count: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface CreateEntryRequest {
  title: string;
  content: string;
  entryDate: string;
  mood?: string;
  tagIds: string[];
}