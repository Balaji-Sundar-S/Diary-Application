import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView,
  Platform, ScrollView, ActivityIndicator
} from 'react-native';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../constants';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const setUser = useAuthStore((s) => s.setUser);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await authService.login({ email: email.trim(), password });
      setUser(user);
    } catch (error: any) {
      const message = error.response?.data?.title || 'Login failed. Please try again.';
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.emoji}>📔</Text>
          <Text style={styles.title}>My Diary</Text>
          <Text style={styles.subtitle}>Your private space to write freely</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor={COLORS.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor={COLORS.textLight}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>
              Don't have an account?{' '}
              <Text style={styles.linkBold}>Create one</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.background },
  scroll:     { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header:     { alignItems: 'center', marginBottom: 40 },
  emoji:      { fontSize: 64, marginBottom: 12 },
  title:      { fontSize: 32, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  subtitle:   { fontSize: 16, color: COLORS.textLight, textAlign: 'center' },
  form:       { backgroundColor: COLORS.surface, borderRadius: 16, padding: 24, elevation: 2 },
  label:      { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input:      {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    padding: 14, fontSize: 16, color: COLORS.text,
    backgroundColor: COLORS.background, marginBottom: 16
  },
  button:         {
    backgroundColor: COLORS.primary, borderRadius: 10,
    padding: 16, alignItems: 'center', marginTop: 8
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText:     { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkButton:     { marginTop: 20, alignItems: 'center' },
  linkText:       { fontSize: 14, color: COLORS.textLight },
  linkBold:       { color: COLORS.primary, fontWeight: '700' },
});