import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from './ActionButton';

export default function EmptyState({ title, subtitle, actionLabel, onAction }) {
  return (
    <View style={styles.empty}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>+</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {actionLabel ? (
        <ActionButton title={actionLabel} onPress={onAction} tone="muted" style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 18,
    backgroundColor: '#ffffff',
    padding: 18,
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
  },
  iconCircle: {
    height: 42,
    width: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    marginBottom: 12,
  },
  iconText: {
    color: '#2563eb',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  title: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },
  action: {
    marginTop: 14,
    alignSelf: 'stretch',
  },
});
