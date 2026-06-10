import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const tabs = [
  { key: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: 'DB' },
  { key: 'assigned', label: 'Assigned', shortLabel: 'Queue', icon: 'Q' },
  { key: 'consultation', label: 'Consult', shortLabel: 'Consult', icon: '+' },
  { key: 'referrals', label: 'Referrals', shortLabel: 'Referrals', icon: 'RF' },
  { key: 'billing', label: 'Billing', shortLabel: 'Billing', icon: '$' },
  { key: 'profile', label: 'Profile', shortLabel: 'Profile', icon: 'DR' },
];

export default function BottomTabBar({ activeTab, onTabPress }) {
  return (
    <View style={styles.bar}>
      {tabs.map((tab) => {
        const active = tab.key === activeTab || (activeTab === 'records' && tab.key === 'consultation');

        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.82}
            onPress={() => onTabPress(tab.key)}
            accessibilityLabel={tab.label}
            style={[styles.tab, active && styles.activeTab]}
          >
            <View style={[styles.iconBadge, active && styles.activeIconBadge]}>
              <Text style={[styles.iconText, active && styles.activeIconText]}>{tab.icon}</Text>
            </View>
            <Text style={[styles.label, active && styles.activeLabel]} numberOfLines={1}>
              {tab.shortLabel}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e6edf5',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
    boxShadow: '0 -10px 24px rgba(15, 23, 42, 0.08)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    minHeight: 56,
  },
  activeTab: {
    backgroundColor: '#eff6ff',
  },
  iconBadge: {
    minWidth: 26,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginBottom: 4,
  },
  activeIconBadge: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  iconText: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '900',
  },
  activeIconText: {
    color: '#ffffff',
  },
  label: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '800',
  },
  activeLabel: {
    color: '#1d4ed8',
  },
});
