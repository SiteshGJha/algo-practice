import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { notificationService } from '../services/notificationService';

export const SduiAuthForm: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleAuth = () => {
    if (!email || !password) {
      notificationService.sendInAppNotification('Auth Error', 'Please fill in all fields', 'WARNING');
      return;
    }
    notificationService.sendInAppNotification(
      'Authenticated',
      `Logged in as ${email} via SDUI dynamic form`,
      'SUCCESS'
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.tabRow}>
        <TouchableOpacity
          onPress={() => setIsRegister(false)}
          style={[styles.tab, !isRegister && styles.tabActive]}
        >
          <Text style={[styles.tabText, !isRegister && styles.tabTextActive]}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setIsRegister(true)}
          style={[styles.tab, isRegister && styles.tabActive]}
        >
          <Text style={[styles.tabText, isRegister && styles.tabTextActive]}>Register</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.inputLabel}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="investor@fintech.com"
        placeholderTextColor="#64748b"
        style={styles.input}
      />

      <Text style={styles.inputLabel}>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="••••••••"
        placeholderTextColor="#64748b"
        style={styles.input}
      />

      <TouchableOpacity onPress={handleAuth} style={styles.submitBtn}>
        <Text style={styles.submitBtnText}>{isRegister ? 'Create Account' : 'Sign In'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 16,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    color: '#64748b',
    fontSize: 14,
  },
  tabTextActive: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  inputLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 12,
    color: '#ffffff',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  submitBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  submitBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
