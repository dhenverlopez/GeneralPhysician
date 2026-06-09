import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import AssignedPatientCard from '../components/AssignedPatientCard';
import Header from '../components/Header';

const statusFilters = [
  { label: 'All', value: 'ALL' },
  { label: 'Waiting', value: 'Waiting' },
  { label: 'In Consultation', value: 'In Consultation' },
  { label: 'Completed', value: 'Completed' },
];
const filterTones = {
  Waiting: '#f97316',
  'In Consultation': '#16a34a',
  Completed: '#2563eb',
  ALL: '#0f172a',
};

export default function AssignedPatientsScreen({ doctor, patients, selectedPatientId, onSelectPatient, onUpdateStatus }) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);

  const filteredPatients = useMemo(() => {
    if (activeFilter === 'ALL') {
      return patients;
    }

    return patients.filter((patient) => patient.status === activeFilter);
  }, [activeFilter, patients]);

  const getFilterCount = (filter) => {
    if (filter.value === 'ALL') {
      return patients.length;
    }

    return patients.filter((patient) => patient.status === filter.value).length;
  };

  const activeFilterOption =
    statusFilters.find((filter) => filter.value === activeFilter) || statusFilters[0];

  const selectFilter = (filterValue) => {
    setActiveFilter(filterValue);
    setFilterMenuVisible(false);
  };

  return (
    <View style={styles.screen}>
      <Header doctor={doctor} />

      <FlatList
        data={filteredPatients}
        keyExtractor={(patient) => patient.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.pageIntro}>
            <Text style={styles.title}>Assigned Patients</Text>
            <Text style={styles.subtitle}>
              View assigned consultations, update status, or open the patient assessment workspace.
            </Text>
            <TouchableOpacity
              activeOpacity={0.84}
              accessibilityRole="button"
              accessibilityState={{ expanded: filterMenuVisible }}
              onPress={() => setFilterMenuVisible(true)}
              style={styles.filterTrigger}
            >
              <View style={styles.filterTriggerLeft}>
                <View
                  style={[
                    styles.filterDot,
                    { backgroundColor: filterTones[activeFilterOption.value] },
                  ]}
                />
                <View style={styles.filterTriggerTextGroup}>
                  <Text style={styles.filterTriggerLabel}>Status</Text>
                  <Text style={styles.filterTriggerValue}>{activeFilterOption.label}</Text>
                </View>
              </View>
              <View style={styles.filterTriggerRight}>
                <View style={styles.filterCount}>
                  <Text style={styles.filterCountText}>{getFilterCount(activeFilterOption)}</Text>
                </View>
                <View style={styles.chevron}>
                  <View style={styles.chevronLineLeft} />
                  <View style={styles.chevronLineRight} />
                </View>
              </View>
            </TouchableOpacity>

            <Modal
              visible={filterMenuVisible}
              transparent
              animationType="fade"
              onRequestClose={() => setFilterMenuVisible(false)}
            >
              <Pressable style={styles.dropdownBackdrop} onPress={() => setFilterMenuVisible(false)}>
                <View style={styles.dropdownPanel} onStartShouldSetResponder={() => true}>
                  <View style={styles.dropdownHeader}>
                    <View style={styles.dropdownHeaderText}>
                      <Text style={styles.dropdownTitle}>Filter queue</Text>
                      <Text style={styles.dropdownSubtitle}>Status view</Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={() => setFilterMenuVisible(false)}
                      style={styles.dropdownCloseButton}
                      accessibilityLabel="Close status filter"
                    >
                      <View style={styles.dropdownCloseIcon}>
                        <View style={[styles.dropdownCloseLine, styles.dropdownCloseLineLeft]} />
                        <View style={[styles.dropdownCloseLine, styles.dropdownCloseLineRight]} />
                      </View>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.filterOptionsList}>
                    {statusFilters.map((filter) => {
                      const active = activeFilter === filter.value;

                      return (
                        <TouchableOpacity
                          key={filter.value}
                          activeOpacity={0.84}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          onPress={() => selectFilter(filter.value)}
                          style={[styles.filterOption, active && styles.filterOptionActive]}
                        >
                          <View style={styles.filterOptionLeft}>
                            <View style={[styles.filterOptionIcon, active && styles.filterOptionIconActive]}>
                              <View
                                style={[
                                  styles.filterDot,
                                  { backgroundColor: filterTones[filter.value] },
                                ]}
                              />
                            </View>
                            <View style={styles.filterOptionTextGroup}>
                              <Text style={[styles.filterOptionLabel, active && styles.filterOptionLabelActive]}>
                                {filter.label}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.filterOptionRight}>
                            <View style={[styles.filterOptionCount, active && styles.filterOptionCountActive]}>
                              <Text
                                style={[
                                  styles.filterOptionCountText,
                                  active && styles.filterOptionCountTextActive,
                                ]}
                              >
                                {getFilterCount(filter)}
                              </Text>
                            </View>
                            <View style={[styles.selectedCircle, active && styles.selectedCircleActive]}>
                              {active ? (
                                <View style={styles.selectedMark}>
                                  <View style={[styles.selectedMarkLine, styles.selectedMarkShort]} />
                                  <View style={[styles.selectedMarkLine, styles.selectedMarkLong]} />
                                </View>
                              ) : null}
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </Pressable>
            </Modal>
          </View>
        }
        renderItem={({ item }) => (
          <AssignedPatientCard
            patient={item}
            selected={item.id === selectedPatientId}
            onPress={() => onSelectPatient(item.id, 'info')}
            onStatusChange={onUpdateStatus}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No {activeFilter.toLowerCase()} patients</Text>
            <Text style={styles.emptySubtitle}>Choose another status to view more assigned patients.</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  pageIntro: {
    marginBottom: 14,
  },
  title: {
    color: '#0f172a',
    fontSize: 25,
    fontWeight: '900',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  filterTrigger: {
    minHeight: 68,
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.07)',
  },
  filterTriggerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  filterTriggerTextGroup: {
    flex: 1,
  },
  filterTriggerLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  filterTriggerValue: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  filterTriggerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  filterDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  filterCount: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
  },
  filterCountText: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '900',
  },
  chevron: {
    height: 18,
    width: 18,
    position: 'relative',
  },
  chevronLineLeft: {
    position: 'absolute',
    top: 8,
    left: 3,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#64748b',
    transform: [{ rotate: '45deg' }],
  },
  chevronLineRight: {
    position: 'absolute',
    top: 8,
    right: 3,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#64748b',
    transform: [{ rotate: '-45deg' }],
  },
  dropdownBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
    paddingHorizontal: 18,
  },
  dropdownPanel: {
    width: '100%',
    maxWidth: 390,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    padding: 14,
    boxShadow: '0 18px 42px rgba(15, 23, 42, 0.24)',
  },
  dropdownTitle: {
    color: '#0f172a',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  dropdownHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  dropdownSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },
  dropdownCloseButton: {
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  dropdownCloseIcon: {
    height: 16,
    width: 16,
    position: 'relative',
  },
  dropdownCloseLine: {
    position: 'absolute',
    top: 7,
    left: 2,
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#334155',
  },
  dropdownCloseLineLeft: {
    transform: [{ rotate: '45deg' }],
  },
  dropdownCloseLineRight: {
    transform: [{ rotate: '-45deg' }],
  },
  filterOptionsList: {
    gap: 6,
    paddingTop: 10,
  },
  filterOption: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e6edf5',
    backgroundColor: '#ffffff',
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  filterOptionActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
    boxShadow: '0 6px 14px rgba(37, 99, 235, 0.1)',
  },
  filterOptionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  filterOptionIcon: {
    height: 28,
    width: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterOptionIconActive: {
    backgroundColor: '#ffffff',
    borderColor: '#bfdbfe',
  },
  filterOptionTextGroup: {
    flex: 1,
  },
  filterOptionLabel: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
  },
  filterOptionLabelActive: {
    color: '#1d4ed8',
  },
  filterOptionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  filterOptionCount: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
  },
  filterOptionCountActive: {
    backgroundColor: '#dbeafe',
  },
  filterOptionCountText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '900',
  },
  filterOptionCountTextActive: {
    color: '#2563eb',
  },
  selectedCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircleActive: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  selectedMark: {
    height: 10,
    width: 10,
    position: 'relative',
  },
  selectedMarkLine: {
    position: 'absolute',
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  selectedMarkShort: {
    height: 5,
    width: 2,
    left: 3,
    top: 4,
    transform: [{ rotate: '-45deg' }],
  },
  selectedMarkLong: {
    height: 9,
    width: 2,
    left: 7,
    top: 1,
    transform: [{ rotate: '45deg' }],
  },
  emptyState: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    padding: 18,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  emptySubtitle: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
  list: {
    padding: 18,
    paddingBottom: 24,
  },
});
