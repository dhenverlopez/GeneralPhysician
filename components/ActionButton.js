import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

const tones = {
  primary: {
    backgroundColor: '#2563eb',
    borderColor: '#1d4ed8',
    color: '#ffffff',
  },
  success: {
    backgroundColor: '#16a34a',
    borderColor: '#15803d',
    color: '#ffffff',
  },
  danger: {
    backgroundColor: '#dc2626',
    borderColor: '#b91c1c',
    color: '#ffffff',
  },
  warning: {
    backgroundColor: '#f59e0b',
    borderColor: '#d97706',
    color: '#ffffff',
  },
  ghost: {
    backgroundColor: '#ffffff',
    borderColor: '#dbeafe',
    color: '#1d4ed8',
  },
  muted: {
    backgroundColor: '#eff6ff',
    borderColor: '#dbeafe',
    color: '#1d4ed8',
  },
};

export default function ActionButton({ title, onPress, tone = 'primary', style, labelStyle, disabled }) {
  const colors = tones[tone] || tones.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor },
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.label, { color: colors.color }, labelStyle]} numberOfLines={2}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.08)',
  },
  label: {
    maxWidth: '100%',
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.48,
  },
});
