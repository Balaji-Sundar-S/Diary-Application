import { Platform } from 'react-native';

// ── Change this to your PC WiFi IP when testing on real Android phone ──
const LOCAL_IP = '192.168.56.1';

export const API_BASE_URL = Platform.select({
  android: `https://deep-glasses-worry.loca.lt/api/v1`,   // real Android phone
  ios:     `https://deep-glasses-worry.loca.lt/api/v1`,   // real iOS phone
  default: `http://localhost:5082/api/v1`,      // web browser
});

// ── Mood options ───────────────────────────────────────────────────────
export const MOODS = [
  { value: 'happy',    label: 'Happy',    emoji: '😊' },
  { value: 'sad',      label: 'Sad',      emoji: '😢' },
  { value: 'neutral',  label: 'Neutral',  emoji: '😐' },
  { value: 'excited',  label: 'Excited',  emoji: '🤩' },
  { value: 'anxious',  label: 'Anxious',  emoji: '😰' },
  { value: 'angry',    label: 'Angry',    emoji: '😠' },
  { value: 'grateful', label: 'Grateful', emoji: '🙏' },
  { value: 'tired',    label: 'Tired',    emoji: '😴' },
];

// ── Color palette ──────────────────────────────────────────────────────
export const COLORS = {
  primary:     '#6366f1',
  primaryDark: '#4f46e5',
  background:  '#f8f7ff',
  surface:     '#ffffff',
  text:        '#1e1b4b',
  textLight:   '#6b7280',
  border:      '#e5e7eb',
  error:       '#ef4444',
  success:     '#10b981',
  happy:       '#fbbf24',
  sad:         '#60a5fa',
  neutral:     '#9ca3af',
  excited:     '#f472b6',
  anxious:     '#fb923c',
  angry:       '#f87171',
  grateful:    '#34d399',
  tired:       '#a78bfa',
};