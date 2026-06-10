import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ActionButton from './ActionButton';

const SPECIALIST_DEPARTMENTS = [
  {
    value: 'Cardiology',
    label: 'Cardiology',
    description: 'Heart symptoms, blood pressure, chest discomfort',
  },
  {
    value: 'Dermatology',
    label: 'Dermatology',
    description: 'Rashes, skin lesions, allergic skin reactions',
  },
  {
    value: 'Pediatrics',
    label: 'Pediatrics',
    description: 'Infants, children, and adolescent concerns',
  },
  {
    value: 'Neurology',
    label: 'Neurology',
    description: 'Headache, seizures, dizziness, nerve symptoms',
  },
];

const THERAPY_SERVICES = [
  {
    value: 'Physical Therapy',
    label: 'Physical Therapy',
    description: 'Mobility, strength, recovery, and pain support',
  },
  {
    value: 'Occupational Therapy',
    label: 'Occupational Therapy',
    description: 'Daily tasks, coordination, and fine motor support',
  },
  {
    value: 'Speech Therapy',
    label: 'Speech Therapy',
    description: 'Speech, language, and swallowing concerns',
  },
];

const REFERRAL_TYPES = {
  specialist: {
    label: 'Specialist',
    actionLabel: 'Refer to Specialist',
    fieldLabel: 'Specialist Department',
    placeholder: 'Choose a specialist department',
    helperText: 'Choose the closest specialty for the patient handoff.',
    options: SPECIALIST_DEPARTMENTS,
  },
  therapist: {
    label: 'Therapist',
    actionLabel: 'Refer to Therapist',
    fieldLabel: 'Therapist Type',
    placeholder: 'Choose a therapist type',
    helperText: 'Select the therapy service that best matches the care need.',
    options: THERAPY_SERVICES,
  },
};

const URGENCY_LEVELS = ['Normal', 'Urgent', 'Emergency'];

export default function ReferralModal({
  visible,
  patientName,
  initialReferralType = 'specialist',
  onClose,
  onSubmit,
}) {
  const safeInitialType = initialReferralType === 'therapist' ? 'therapist' : 'specialist';
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [urgency, setUrgency] = useState('Normal');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const insets = useSafeAreaInsets();
  const compactTopInset = Math.min(insets.top, 16);
  const compactBottomInset = Math.min(insets.bottom, 20);
  const referralType = safeInitialType;
  const referralConfig = REFERRAL_TYPES[referralType];
  const selectedOption =
    referralConfig.options.find((option) => option.value === selectedDepartment) || null;

  useEffect(() => {
    if (visible) {
      setSelectedDepartment('');
      setUrgency('Normal');
      setReason('');
      setNotes('');
      setShowDepartmentDropdown(false);
    }
  }, [visible, safeInitialType]);

  const handleSubmit = () => {
    if (!selectedDepartment || !reason.trim()) {
      Alert.alert(
        'Missing Information',
        `Please select a ${referralConfig.fieldLabel.toLowerCase()} and enter a referral reason.`
      );
      return;
    }

    onSubmit({
      type: referralType,
      department: selectedDepartment,
      urgency,
      reason,
      notes,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    resetForm();
  };

  const resetForm = () => {
    setSelectedDepartment('');
    setUrgency('Normal');
    setReason('');
    setNotes('');
    setShowDepartmentDropdown(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={resetForm}>
      <KeyboardAvoidingView 
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalHeader, { paddingTop: compactTopInset + 10 }]}>
            <Text style={styles.modalTitle}>Refer {patientName} to {referralConfig.label}</Text>
            <Text style={styles.modalSubtitle}>
              Choose the care team, urgency, reason, and notes for continued care.
            </Text>
          </View>

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.modalContentInner}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.fieldGroup}>
              <View style={styles.fieldLabelRow}>
                <Text style={styles.fieldLabel}>{referralConfig.fieldLabel}</Text>
                <Text style={styles.fieldHint}>
                  {showDepartmentDropdown ? 'Tap an option' : selectedDepartment ? 'Selected' : 'Tap to choose'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setShowDepartmentDropdown((current) => !current)}
                style={[
                  styles.dropdownTrigger,
                  showDepartmentDropdown && styles.dropdownTriggerOpen,
                  selectedOption && styles.dropdownTriggerSelected,
                ]}
              >
                <View style={styles.dropdownTriggerTextGroup}>
                  <Text style={styles.dropdownTriggerKicker}>Selected Care Team</Text>
                  <Text
                    style={[
                      styles.dropdownTriggerValue,
                      !selectedOption && styles.dropdownTriggerValuePlaceholder,
                    ]}
                  >
                    {selectedOption ? selectedOption.label : referralConfig.placeholder}
                  </Text>
                  <Text style={styles.dropdownTriggerHelper}>
                    {selectedOption ? selectedOption.description : referralConfig.helperText}
                  </Text>
                </View>

                <View style={[styles.chevronWrap, showDepartmentDropdown && styles.chevronWrapOpen]}>
                  <View
                    style={[
                      styles.chevronLine,
                      styles.chevronLineLeft,
                      showDepartmentDropdown && styles.chevronLineLeftOpen,
                    ]}
                  />
                  <View
                    style={[
                      styles.chevronLine,
                      styles.chevronLineRight,
                      showDepartmentDropdown && styles.chevronLineRightOpen,
                    ]}
                  />
                </View>
              </TouchableOpacity>

              {showDepartmentDropdown ? (
                <View style={styles.dropdownMenu}>
                  {referralConfig.options.map((option, index) => {
                    const isSelected = selectedDepartment === option.value;

                    return (
                      <TouchableOpacity
                        key={option.value}
                        activeOpacity={0.82}
                        onPress={() => {
                          setSelectedDepartment(option.value);
                          setShowDepartmentDropdown(false);
                        }}
                        style={[
                          styles.dropdownOptionRow,
                          index !== referralConfig.options.length - 1 && styles.dropdownOptionRowBorder,
                          isSelected && styles.dropdownOptionRowSelected,
                        ]}
                      >
                        <View style={styles.dropdownOptionTextGroup}>
                          <Text style={[styles.dropdownOptionTitle, isSelected && styles.dropdownOptionTitleSelected]}>
                            {option.label}
                          </Text>
                          <Text
                            style={[
                              styles.dropdownOptionDescription,
                              isSelected && styles.dropdownOptionDescriptionSelected,
                            ]}
                          >
                            {option.description}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.dropdownOptionCheck,
                            isSelected && styles.dropdownOptionCheckSelected,
                          ]}
                        >
                          {isSelected ? (
                            <View style={styles.dropdownOptionCheckMark}>
                              <View style={[styles.dropdownOptionCheckLine, styles.dropdownOptionCheckShort]} />
                              <View style={[styles.dropdownOptionCheckLine, styles.dropdownOptionCheckLong]} />
                            </View>
                          ) : null}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Urgency Level</Text>
              <View style={styles.urgencyContainer}>
                {URGENCY_LEVELS.map((level) => (
                  <ActionButton
                    key={level}
                    title={level}
                    onPress={() => setUrgency(level)}
                    tone={urgency === level ? (level === 'Emergency' ? 'danger' : 'primary') : 'ghost'}
                    style={styles.urgencyButton}
                    labelStyle={styles.urgencyButtonLabel}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Referral Reason</Text>
              <TextInput
                value={reason}
                onChangeText={setReason}
                placeholder="Explain why you're referring this patient..."
                placeholderTextColor="#94a3b8"
                multiline
                textAlignVertical="top"
                style={styles.reasonInput}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Referral Notes</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Add clinical context, precautions, or handoff notes..."
                placeholderTextColor="#94a3b8"
                multiline
                textAlignVertical="top"
                style={styles.reasonInput}
              />
            </View>
          </ScrollView>

          <View 
            style={[
              styles.modalFooter, 
              { paddingBottom: compactBottomInset + 12, paddingTop: 12 }
            ]}
          >
            <ActionButton
              title="Cancel"
              onPress={resetForm}
              tone="ghost"
              style={styles.footerButton}
            />
            <ActionButton
              title="Submit Referral"
              onPress={handleSubmit}
              tone="success"
              style={styles.footerButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  modalTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldLabel: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  fieldHint: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '800',
  },
  dropdownTrigger: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    boxShadow: '0 8px 18px rgba(15, 23, 42, 0.05)',
  },
  dropdownTriggerOpen: {
    borderColor: '#93c5fd',
    boxShadow: '0 10px 22px rgba(37, 99, 235, 0.08)',
  },
  dropdownTriggerSelected: {
    backgroundColor: '#f8fbff',
  },
  dropdownTriggerTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  dropdownTriggerKicker: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dropdownTriggerValue: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
  },
  dropdownTriggerValuePlaceholder: {
    color: '#64748b',
  },
  dropdownTriggerHelper: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  chevronWrap: {
    height: 18,
    width: 18,
    position: 'relative',
    flexShrink: 0,
  },
  chevronWrapOpen: {
    transform: [{ rotate: '180deg' }],
  },
  chevronLine: {
    position: 'absolute',
    top: 8,
    width: 10,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#64748b',
  },
  chevronLineLeft: {
    left: 1,
    transform: [{ rotate: '45deg' }],
  },
  chevronLineRight: {
    right: 1,
    transform: [{ rotate: '-45deg' }],
  },
  chevronLineLeftOpen: {
    backgroundColor: '#2563eb',
  },
  chevronLineRightOpen: {
    backgroundColor: '#2563eb',
  },
  dropdownMenu: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    marginTop: 8,
    overflow: 'hidden',
    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.08)',
  },
  dropdownOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownOptionRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  dropdownOptionRowSelected: {
    backgroundColor: '#eff6ff',
  },
  dropdownOptionTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  dropdownOptionTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 18,
  },
  dropdownOptionTitleSelected: {
    color: '#1d4ed8',
  },
  dropdownOptionDescription: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  dropdownOptionDescriptionSelected: {
    color: '#3b82f6',
  },
  dropdownOptionCheck: {
    height: 22,
    width: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    flexShrink: 0,
  },
  dropdownOptionCheckSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  dropdownOptionCheckMark: {
    height: 11,
    width: 11,
    position: 'relative',
  },
  dropdownOptionCheckLine: {
    position: 'absolute',
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  dropdownOptionCheckShort: {
    height: 5,
    width: 2,
    left: 3,
    top: 5,
    transform: [{ rotate: '-45deg' }],
  },
  dropdownOptionCheckLong: {
    height: 10,
    width: 2,
    left: 7,
    top: 1,
    transform: [{ rotate: '45deg' }],
  },
  urgencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  urgencyButton: {
    flex: 1,
    minWidth: 88,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  urgencyButtonLabel: {
    fontSize: 13,
  },
  reasonInput: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    borderTopWidth: 1,
    borderTopColor: '#e6edf5',
  },
  footerButton: {
    flex: 1,
    minHeight: 44,
  },
});
