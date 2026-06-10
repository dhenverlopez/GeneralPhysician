import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const badgeStyles = {
  'In Consultation': {
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  Waiting: {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  Completed: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  Available: {
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  Inactive: {
    backgroundColor: '#f1f5f9',
    color: '#64748b',
    borderColor: '#e2e8f0',
  },
  Overdue: {
    backgroundColor: '#fff1f2',
    color: '#dc2626',
    borderColor: '#fecdd3',
  },
  Routine: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  Urgent: {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  Pending: {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  'HMO Pending': {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  Paid: {
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  Approved: {
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  Rejected: {
    backgroundColor: '#fff1f2',
    color: '#dc2626',
    borderColor: '#fecdd3',
  },
  Referred: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  'Not referred': {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#e2e8f0',
  },
};

export default function StatusBadge({ status, compact }) {
  const colors = badgeStyles[status] || {
    backgroundColor: '#eef2ff',
    color: '#3730a3',
    borderColor: '#c7d2fe',
  };

  return (
    <View
      style={[
        styles.badge,
        compact && styles.compact,
        { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor },
      ]}
    >
      <Text style={[styles.text, compact && styles.compactText, { color: colors.color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  compact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '900',
  },
  compactText: {
    fontSize: 11,
  },
});
