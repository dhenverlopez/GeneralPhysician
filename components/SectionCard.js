import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export default function SectionCard({ title, subtitle, children, action, style }) {
  const { width } = useWindowDimensions();
  const shouldStackHeader = Boolean(action) && width < 520;

  return (
    <View style={[styles.card, style]}>
      {(title || subtitle || action) && (
        <View style={[styles.header, shouldStackHeader && styles.stackedHeader]}>
          <View style={[styles.titleGroup, shouldStackHeader && styles.stackedTitleGroup]}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {action ? <View style={[styles.action, shouldStackHeader && styles.stackedAction]}>{action}</View> : null}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 16,
    marginBottom: 14,
    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.06)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  stackedHeader: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  titleGroup: {
    flex: 1,
    minWidth: 0,
  },
  stackedTitleGroup: {
    width: '100%',
  },
  title: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 3,
    lineHeight: 18,
  },
  action: {
    flexShrink: 0,
    maxWidth: '100%',
  },
  stackedAction: {
    width: '100%',
  },
});
