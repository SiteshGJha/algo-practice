import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { notificationService, InAppNotification } from '../services/notificationService';

export const SduiBannerNotification: React.FC = () => {
  const [currentNotif, setCurrentNotif] = useState<InAppNotification | null>(
    notificationService.getHistory()[0] || null
  );

  useEffect(() => {
    const unsubscribe = notificationService.subscribe((n) => {
      setCurrentNotif(n);
    });
    return unsubscribe;
  }, []);

  if (!currentNotif) return null;

  const bgColors: Record<string, string> = {
    INFO: '#1e293b',
    SUCCESS: '#064e3b',
    WARNING: '#78350f',
    ALERT: '#831843',
  };

  return (
    <View style={[styles.banner, { backgroundColor: bgColors[currentNotif.type] || '#1e293b' }]}>
      <Text style={styles.title}>{currentNotif.title}</Text>
      <Text style={styles.body}>{currentNotif.body}</Text>
      <Text style={styles.time}>{currentNotif.timestamp}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  title: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  body: {
    color: '#e2e8f0',
    fontSize: 11,
    marginTop: 2,
  },
  time: {
    color: '#94a3b8',
    fontSize: 9,
    marginTop: 4,
    textAlign: 'right',
  },
});
