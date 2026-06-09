import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import StatusBadge from './StatusBadge';

const statusOptions = ['Waiting', 'In Consultation', 'Completed'];

export default function AssignedPatientCard({ patient, selected, onPress, onStatusChange }) {
  const isPriority = patient.status === 'In Consultation';
  const isRejected = patient.consultationRequestStatus === 'Rejected';

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[styles.card, selected && styles.selectedCard, isPriority && styles.activeCard]}
    >
      <View style={styles.topRow}>
        <View style={styles.identityRow}>
          <View style={[styles.avatar, isPriority && styles.priorityAvatar]}>
            <Text style={[styles.avatarText, isPriority && styles.priorityAvatarText]}>{patient.initials}</Text>
          </View>
          <View style={styles.patientTitle}>
            <Text style={styles.queue}>{patient.queueNumber}</Text>
            <Text style={styles.name}>{patient.name}</Text>
          </View>
        </View>
        <StatusBadge status={patient.status} compact />
      </View>

      <View style={styles.requestRow}>
        <Text style={styles.requestLabel}>Request</Text>
        <StatusBadge status={patient.consultationRequestStatus || 'Pending'} compact />
        {isRejected ? <Text style={styles.rejectedText}>Review before accepting.</Text> : null}
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Department</Text>
          <Text style={styles.metaValue}>{patient.specialty}</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Triaged</Text>
          <Text style={styles.metaValue}>{patient.triagedTime}</Text>
        </View>
      </View>

      <Text style={styles.complaintLabel}>Concern</Text>
      <Text style={styles.complaint}>{patient.complaint}</Text>

      <View style={styles.statusEditor}>
        <Text style={styles.statusEditorLabel}>Update status</Text>
        <View style={styles.statusButtons}>
          {statusOptions.map((status) => {
            const active = patient.status === status;

            return (
              <TouchableOpacity
                key={status}
                activeOpacity={0.82}
                onPress={() => onStatusChange(patient.id, status)}
                style={[styles.statusButton, active && styles.statusButtonActive]}
              >
                <Text style={[styles.statusButtonText, active && styles.statusButtonTextActive]}>
                  {status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      {isPriority ? <View style={styles.priorityBar} /> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 16,
    marginBottom: 14,
    overflow: 'hidden',
    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.06)',
  },
  selectedCard: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  activeCard: {
    borderColor: '#86efac',
    boxShadow: '0 12px 28px rgba(22, 163, 74, 0.14)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  identityRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  avatar: {
    height: 42,
    width: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  priorityAvatar: {
    backgroundColor: '#2563eb',
    borderColor: '#1d4ed8',
  },
  avatarText: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '900',
  },
  priorityAvatarText: {
    color: '#ffffff',
  },
  patientTitle: {
    flex: 1,
  },
  requestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  requestLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  rejectedText: {
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: '700',
  },
  queue: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  name: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  metaValue: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  complaintLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 14,
    textTransform: 'uppercase',
  },
  complaint: {
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 3,
  },
  statusEditor: {
    borderTopWidth: 1,
    borderTopColor: '#e6edf5',
    marginTop: 14,
    paddingTop: 13,
  },
  statusEditorLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 9,
    textTransform: 'uppercase',
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    flexGrow: 1,
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    backgroundColor: '#ffffff',
  },
  statusButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  statusButtonText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '900',
  },
  statusButtonTextActive: {
    color: '#ffffff',
  },
  priorityBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#2563eb',
  },
});
