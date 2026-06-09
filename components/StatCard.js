import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from 'expo/node_modules/@expo/vector-icons/Ionicons';

const toneColors = {
  blue: '#2563eb',
  green: '#16a34a',
  yellow: '#f59e0b',
  red: '#dc2626',
  slate: '#475569',
};

const toneBackgrounds = {
  blue: '#eff6ff',
  green: '#f0fdf4',
  yellow: '#fff7ed',
  red: '#fff1f2',
  slate: '#f8fafc',
};

export default function StatCard({ label, value, tone = 'blue', icon }) {
  const color = toneColors[tone] || toneColors.blue;
  const backgroundColor = toneBackgrounds[tone] || toneBackgrounds.blue;

  return (
    <View style={styles.card}>
      <View style={[styles.accent, { backgroundColor }]}>
        {icon ? <Ionicons name={icon} size={24} color={color} /> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 15,
    overflow: 'hidden',
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)',
  },
  accent: {
    height: 36,
    width: 36,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  label: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: 8,
    letterSpacing: 0,
  },
});
