import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { COLORS } from '../constants';

export default function SplashScreen() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await authService.getStoredToken();
      if (!token) {
        setUser(null);
      }
      // Token exists but we need user info
      // For MVP just clear and force re-login
      setUser(null);
    } catch {
      setUser(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>📔</Text>
      <Text style={styles.title}>My Diary</Text>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={styles.loader}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', backgroundColor: COLORS.background
  },
  emoji:  { fontSize: 80, marginBottom: 16 },
  title:  { fontSize: 36, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  loader: { marginTop: 40 },
});