import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import Header from '../components/Header';
import StatusBadge from '../components/StatusBadge';

const defaultAvailability = [
  { id: 'weekday', day: 'Monday - Friday', hours: '8:00 AM - 5:00 PM', active: true },
  { id: 'saturday', day: 'Saturday', hours: '9:00 AM - 1:00 PM', active: true },
  { id: 'sunday', day: 'Sunday', hours: 'Closed', active: false },
];

const dayOptions = [
  'Monday - Friday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const timeOptions = [
  'Closed',
  '7:00 AM - 3:00 PM',
  '8:00 AM - 5:00 PM',
  '9:00 AM - 1:00 PM',
  '9:00 AM - 5:00 PM',
  '10:00 AM - 6:00 PM',
  '1:00 PM - 5:00 PM',
  '24 Hours',
];

function stripDoctorPrefix(value = '') {
  return value.replace(/^Dr\.?\s+/i, '').trim();
}

function splitDoctorName(doctor) {
  const name = stripDoctorPrefix(doctor.name || '');
  const parts = name.split(' ').filter(Boolean);

  return {
    firstName: doctor.firstName || parts[0] || '',
    lastName: doctor.lastName || parts.slice(1).join(' ') || '',
  };
}

function makeInitials(firstName, lastName, fallback = 'DR') {
  const first = stripDoctorPrefix(firstName).charAt(0);
  const last = lastName.trim().charAt(0);
  const initials = `${first}${last}`.toUpperCase();

  return initials || fallback;
}

function buildProfileDraft(doctor) {
  const names = splitDoctorName(doctor);

  return {
    firstName: stripDoctorPrefix(names.firstName),
    lastName: names.lastName,
    specialty: doctor.specialty || 'General Physician',
    licenseNumber: doctor.licenseNumber || 'MD-2021-12345',
    email: doctor.email || 'adrian.reyes@okiedoc.com',
    mobileNumber: doctor.mobileNumber || doctor.contact || '',
    clinicFacility: doctor.clinicFacility || doctor.hospital || '',
  };
}

function buildAvailabilityDraft(doctor) {
  return (doctor.availability && doctor.availability.length > 0
    ? doctor.availability
    : defaultAvailability
  ).map((item) => ({ ...item }));
}

function ProfileInput({ label, value, onChangeText, editable, keyboardType, autoCapitalize = 'words' }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        placeholderTextColor="#94a3b8"
        style={[styles.input, !editable && styles.inputReadonly]}
      />
    </View>
  );
}

function MiniAction({ label, onPress, tone = 'primary' }) {
  const isPrimary = tone === 'primary';

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[styles.miniAction, isPrimary ? styles.miniActionPrimary : styles.miniActionGhost]}
    >
      <Text style={[styles.miniActionText, isPrimary ? styles.miniActionTextPrimary : styles.miniActionTextGhost]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function DetailLine({ label, value }) {
  return (
    <View style={styles.detailLine}>
      <View style={styles.detailIcon}>
        <Text style={styles.detailIconText}>{label.slice(0, 2).toUpperCase()}</Text>
      </View>
      <View style={styles.detailCopy}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

function StatusPill({ label, active }) {
  return (
    <View style={[styles.statusPill, active ? styles.statusPillActive : styles.statusPillInactive]}>
      <Text style={[styles.statusPillText, active ? styles.statusPillTextActive : styles.statusPillTextInactive]}>
        {label}
      </Text>
    </View>
  );
}

function SectionHeader({ title, subtitle, editing, onEdit, onSave, onCancel }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {editing ? (
        <View style={styles.sectionActions}>
          <MiniAction label="Cancel" onPress={onCancel} tone="ghost" />
          <MiniAction label="Save" onPress={onSave} />
        </View>
      ) : (
        <MiniAction label="Edit" onPress={onEdit} tone="ghost" />
      )}
    </View>
  );
}

function SelectControl({ label, value, onPress, disabled }) {
  return (
    <View style={styles.selectControlGroup}>
      <Text style={styles.selectControlLabel}>{label}</Text>
      <TouchableOpacity
        activeOpacity={0.82}
        disabled={disabled}
        onPress={onPress}
        style={[styles.selectControl, disabled && styles.selectControlDisabled]}
      >
        <Text style={[styles.selectControlText, disabled && styles.selectControlTextDisabled]} numberOfLines={1}>
          {value}
        </Text>
        <View style={styles.selectChevron}>
          <View style={styles.selectChevronLeft} />
          <View style={styles.selectChevronRight} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

function ChoicePicker({ visible, title, subtitle, options, selectedValue, onSelect, onClose, maxHeight }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.choicePickerOverlay}>
        <TouchableOpacity activeOpacity={1} onPress={onClose} style={styles.choicePickerBackdrop} />
        <View style={styles.choicePickerPanel}>
          <View style={styles.choicePickerHeader}>
            <View style={styles.choicePickerHeaderCopy}>
              <Text style={styles.choicePickerTitle}>{title}</Text>
              <Text style={styles.choicePickerSubtitle}>{subtitle}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={onClose}
              style={styles.choicePickerClose}
              accessibilityLabel={`Close ${title}`}
            >
              <View style={styles.choicePickerCloseIcon}>
                <View style={[styles.choicePickerCloseLine, styles.choicePickerCloseLineLeft]} />
                <View style={[styles.choicePickerCloseLine, styles.choicePickerCloseLineRight]} />
              </View>
            </TouchableOpacity>
          </View>

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
            style={[styles.choicePickerList, { maxHeight }]}
            contentContainerStyle={styles.choicePickerListContent}
          >
            {options.map((option) => {
              const selected = selectedValue === option;

              return (
                <TouchableOpacity
                  key={option}
                  activeOpacity={0.82}
                  onPress={() => onSelect(option)}
                  style={[styles.choiceOption, selected && styles.choiceOptionSelected]}
                >
                  <View style={styles.choiceOptionMain}>
                    <View style={[styles.choiceOptionAccent, selected && styles.choiceOptionAccentSelected]} />
                    <Text style={[styles.choiceOptionText, selected && styles.choiceOptionTextSelected]}>
                      {option}
                    </Text>
                  </View>
                  {selected ? (
                    <View style={styles.choiceOptionCheck}>
                      <View style={[styles.choiceOptionCheckLine, styles.choiceOptionCheckShort]} />
                      <View style={[styles.choiceOptionCheckLine, styles.choiceOptionCheckLong]} />
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function AvailabilityRow({ item, editable, onOpenPicker, onToggle }) {
  return (
    <View style={styles.availabilityRow}>
      <View style={[styles.availabilityIcon, item.active ? styles.availabilityIconActive : styles.availabilityIconInactive]}>
        <Text
          style={[
            styles.availabilityIconText,
            item.active ? styles.availabilityIconTextActive : styles.availabilityIconTextInactive,
          ]}
        >
          {item.day.slice(0, 2).toUpperCase()}
        </Text>
      </View>

      <View style={styles.availabilityCopy}>
        {editable ? (
          <View style={styles.availabilitySelectGrid}>
            <SelectControl
              label="Day"
              value={item.day}
              onPress={() => onOpenPicker(item.id, 'day')}
            />
            <SelectControl
              label="Time"
              value={item.hours}
              onPress={() => onOpenPicker(item.id, 'hours')}
            />
          </View>
        ) : (
          <>
            <Text style={styles.availabilityDay}>{item.day}</Text>
            <Text style={styles.availabilityHours}>{item.hours}</Text>
          </>
        )}
      </View>

      <View style={styles.availabilityStatus}>
        <StatusPill label={item.active ? 'Active' : 'Inactive'} active={item.active} />
        {editable ? (
          <Switch
            value={item.active}
            onValueChange={onToggle}
            trackColor={{ false: '#e2e8f0', true: '#bfdbfe' }}
            thumbColor={item.active ? '#2563eb' : '#94a3b8'}
          />
        ) : null}
      </View>
    </View>
  );
}

function AccountToggleRow({ label, helper, value, activeLabel, inactiveLabel, onValueChange }) {
  return (
    <View style={styles.accountRow}>
      <View style={styles.accountCopy}>
        <Text style={styles.accountLabel}>{label}</Text>
        <Text style={styles.accountHelper}>{helper}</Text>
      </View>
      <View style={styles.accountControl}>
        <StatusPill label={value ? activeLabel : inactiveLabel} active={value} />
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#e2e8f0', true: '#bbf7d0' }}
          thumbColor={value ? '#16a34a' : '#94a3b8'}
        />
      </View>
    </View>
  );
}

export default function ProfileScreen({ doctor, onUpdateDoctor, onLogout }) {
  const { width, height } = useWindowDimensions();
  const isWide = width >= 620;
  const [profileDraft, setProfileDraft] = useState(() => buildProfileDraft(doctor));
  const [availabilityDraft, setAvailabilityDraft] = useState(() => buildAvailabilityDraft(doctor));
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingAvailability, setEditingAvailability] = useState(false);
  const [availabilityPicker, setAvailabilityPicker] = useState(null);

  const accountActive = doctor.accountStatus !== 'Inactive';
  const directBookingsEnabled = doctor.directBookingsEnabled !== false;
  const choicePickerListMaxHeight = Math.min(340, Math.max(220, height - 280));
  const activeAvailabilityPickerRow =
    availabilityDraft.find((item) => item.id === availabilityPicker?.rowId) || null;

  useEffect(() => {
    if (!editingProfile) {
      setProfileDraft(buildProfileDraft(doctor));
    }
  }, [doctor, editingProfile]);

  useEffect(() => {
    if (!editingAvailability) {
      setAvailabilityDraft(buildAvailabilityDraft(doctor));
    }
  }, [doctor, editingAvailability]);

  const profileName = useMemo(() => {
    const firstName = stripDoctorPrefix(profileDraft.firstName);
    const lastName = profileDraft.lastName.trim();
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName ? `Dr. ${fullName}` : doctor.name;
  }, [doctor.name, profileDraft.firstName, profileDraft.lastName]);

  const updateProfileField = (field, value) => {
    setProfileDraft((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = () => {
    const firstName = stripDoctorPrefix(profileDraft.firstName);
    const lastName = profileDraft.lastName.trim();
    const specialty = profileDraft.specialty.trim();
    const licenseNumber = profileDraft.licenseNumber.trim();
    const email = profileDraft.email.trim();
    const mobileNumber = profileDraft.mobileNumber.trim();
    const clinicFacility = profileDraft.clinicFacility.trim();

    if (!firstName || !lastName || !specialty || !email || !mobileNumber || !clinicFacility) {
      Alert.alert('Missing information', 'Please complete the required professional information fields.');
      return;
    }

    onUpdateDoctor({
      firstName,
      lastName,
      name: `Dr. ${firstName} ${lastName}`,
      initials: makeInitials(firstName, lastName, doctor.initials),
      specialty,
      licenseNumber,
      email,
      mobileNumber,
      contact: mobileNumber,
      clinicFacility,
      hospital: clinicFacility,
    });
    setEditingProfile(false);
    Alert.alert('Profile updated', 'Your professional information has been saved.');
  };

  const cancelProfileEdit = () => {
    setProfileDraft(buildProfileDraft(doctor));
    setEditingProfile(false);
  };

  const updateAvailabilityRow = (id, patch) => {
    setAvailabilityDraft((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const openAvailabilityPicker = (rowId, field) => {
    setAvailabilityPicker({ rowId, field });
  };

  const closeAvailabilityPicker = () => {
    setAvailabilityPicker(null);
  };

  const selectAvailabilityChoice = (value) => {
    if (!availabilityPicker) {
      return;
    }

    if (availabilityPicker.field === 'day') {
      updateAvailabilityRow(availabilityPicker.rowId, { day: value });
    } else {
      updateAvailabilityRow(availabilityPicker.rowId, {
        hours: value,
        active: value !== 'Closed',
      });
    }

    setAvailabilityPicker(null);
  };

  const toggleAvailabilityActive = (id, isActive) => {
    setAvailabilityDraft((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        if (!isActive) {
          return { ...item, active: false, hours: 'Closed' };
        }

        return {
          ...item,
          active: true,
          hours: item.hours === 'Closed' ? '8:00 AM - 5:00 PM' : item.hours,
        };
      })
    );
  };

  const saveAvailability = () => {
    const cleanedAvailability = availabilityDraft.map((item) => ({
      ...item,
      day: item.day.trim(),
      hours: item.hours.trim(),
    }));
    const hasEmptyRow = cleanedAvailability.some((item) => !item.day || !item.hours);

    if (hasEmptyRow) {
      Alert.alert('Missing schedule', 'Please complete every availability row before saving.');
      return;
    }

    onUpdateDoctor({ availability: cleanedAvailability });
    setEditingAvailability(false);
    Alert.alert('Availability updated', 'Your schedule settings have been saved.');
  };

  const cancelAvailabilityEdit = () => {
    setAvailabilityDraft(buildAvailabilityDraft(doctor));
    setAvailabilityPicker(null);
    setEditingAvailability(false);
  };

  const updateAccountStatus = (isActive) => {
    onUpdateDoctor({
      accountStatus: isActive ? 'Active' : 'Inactive',
      status: isActive ? 'Available' : 'Inactive',
    });
  };

  const updateDirectBookings = (enabled) => {
    onUpdateDoctor({ directBookingsEnabled: enabled });
  };

  return (
    <View style={styles.screen}>
      <Header doctor={doctor} />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageKicker}>Manage your professional information and settings</Text>

        <View style={[styles.profileLayout, isWide && styles.profileLayoutWide]}>
          <View style={[styles.profileCard, isWide && styles.profileCardWide]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{doctor.initials}</Text>
            </View>
            <Text style={styles.name}>{doctor.name}</Text>
            <Text style={styles.role}>{doctor.specialty}</Text>
            <View style={styles.profileStatus}>
              <StatusBadge status={doctor.status} compact />
            </View>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => setEditingProfile(true)}
              style={styles.editProfileButton}
            >
              <Text style={styles.editProfileButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            <View style={styles.summaryDivider} />
            <DetailLine label="Email" value={doctor.email || profileDraft.email} />
            <DetailLine label="Mobile" value={doctor.mobileNumber || doctor.contact} />
            <DetailLine label="Clinic" value={doctor.clinicFacility || doctor.hospital} />
            <DetailLine label="License" value={doctor.licenseNumber || profileDraft.licenseNumber} />
          </View>

          <View style={styles.profileMain}>
            <View style={styles.sectionCard}>
              <SectionHeader
                title="Professional Information"
                subtitle={editingProfile ? 'Update doctor-facing profile details' : profileName}
                editing={editingProfile}
                onEdit={() => setEditingProfile(true)}
                onSave={saveProfile}
                onCancel={cancelProfileEdit}
              />

              <View style={[styles.formGrid, isWide && styles.formGridWide]}>
                <ProfileInput
                  label="First Name"
                  value={profileDraft.firstName}
                  onChangeText={(value) => updateProfileField('firstName', value)}
                  editable={editingProfile}
                />
                <ProfileInput
                  label="Last Name"
                  value={profileDraft.lastName}
                  onChangeText={(value) => updateProfileField('lastName', value)}
                  editable={editingProfile}
                />
                <ProfileInput
                  label="Clinical Role"
                  value={profileDraft.specialty}
                  onChangeText={(value) => updateProfileField('specialty', value)}
                  editable={editingProfile}
                />
                <ProfileInput
                  label="License Number"
                  value={profileDraft.licenseNumber}
                  onChangeText={(value) => updateProfileField('licenseNumber', value)}
                  editable={editingProfile}
                  autoCapitalize="characters"
                />
                <ProfileInput
                  label="Email"
                  value={profileDraft.email}
                  onChangeText={(value) => updateProfileField('email', value)}
                  editable={editingProfile}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <ProfileInput
                  label="Mobile Number"
                  value={profileDraft.mobileNumber}
                  onChangeText={(value) => updateProfileField('mobileNumber', value)}
                  editable={editingProfile}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                />
                <View style={isWide ? styles.inputGroupFull : null}>
                  <ProfileInput
                    label="Clinic Facility"
                    value={profileDraft.clinicFacility}
                    onChangeText={(value) => updateProfileField('clinicFacility', value)}
                    editable={editingProfile}
                  />
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <SectionHeader
                title="Availability Settings"
                subtitle="Clinic schedule visible to queue staff"
                editing={editingAvailability}
                onEdit={() => setEditingAvailability(true)}
                onSave={saveAvailability}
                onCancel={cancelAvailabilityEdit}
              />

              <View style={styles.availabilityList}>
                {availabilityDraft.map((item) => (
                  <AvailabilityRow
                    key={item.id}
                    item={item}
                    editable={editingAvailability}
                    onOpenPicker={openAvailabilityPicker}
                    onToggle={(value) => toggleAvailabilityActive(item.id, value)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeaderCopy}>
                  <Text style={styles.sectionTitle}>Account Status</Text>
                  <Text style={styles.sectionSubtitle}>Control account availability and booking access</Text>
                </View>
              </View>

              <View style={styles.accountList}>
                <AccountToggleRow
                  label="Account Status"
                  helper="Allow this doctor account to receive queue assignments."
                  value={accountActive}
                  activeLabel="Active"
                  inactiveLabel="Inactive"
                  onValueChange={updateAccountStatus}
                />
                <AccountToggleRow
                  label="Direct Bookings"
                  helper="Allow staff to book patients directly into this schedule."
                  value={directBookingsEnabled}
                  activeLabel="Enabled"
                  inactiveLabel="Disabled"
                  onValueChange={updateDirectBookings}
                />
              </View>
            </View>

            <ActionButton title="Logout" onPress={onLogout} tone="danger" />
          </View>
        </View>
      </ScrollView>
      <ChoicePicker
        visible={Boolean(availabilityPicker && activeAvailabilityPickerRow)}
        title={availabilityPicker?.field === 'day' ? 'Available Day' : 'Available Time'}
        subtitle={activeAvailabilityPickerRow?.day || 'Availability'}
        options={availabilityPicker?.field === 'day' ? dayOptions : timeOptions}
        selectedValue={
          availabilityPicker?.field === 'day'
            ? activeAvailabilityPickerRow?.day
            : activeAvailabilityPickerRow?.hours
        }
        onSelect={selectAvailabilityChoice}
        onClose={closeAvailabilityPicker}
        maxHeight={choicePickerListMaxHeight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  content: {
    padding: 18,
    paddingBottom: 24,
    gap: 14,
  },
  pageKicker: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  profileLayout: {
    gap: 14,
  },
  profileLayoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  profileCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    padding: 16,
    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.06)',
  },
  profileCardWide: {
    width: 292,
  },
  avatar: {
    height: 80,
    width: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#dbeafe',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  avatarText: {
    color: '#1d4ed8',
    fontSize: 24,
    fontWeight: '900',
  },
  name: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 14,
  },
  role: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 4,
  },
  profileStatus: {
    alignItems: 'center',
    marginTop: 10,
  },
  editProfileButton: {
    alignSelf: 'center',
    minHeight: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  editProfileButtonText: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '900',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e6edf5',
    marginVertical: 16,
  },
  detailLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  detailIcon: {
    height: 30,
    width: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  detailIconText: {
    color: '#1d4ed8',
    fontSize: 10,
    fontWeight: '900',
  },
  detailCopy: {
    flex: 1,
    minWidth: 0,
  },
  detailLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
  },
  detailValue: {
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 1,
  },
  profileMain: {
    flex: 1,
    gap: 14,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    padding: 16,
    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.05)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  sectionHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 17,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
    marginTop: 3,
  },
  sectionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  miniAction: {
    minHeight: 32,
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniActionPrimary: {
    backgroundColor: '#2563eb',
    borderColor: '#1d4ed8',
  },
  miniActionGhost: {
    backgroundColor: '#ffffff',
    borderColor: '#dbeafe',
  },
  miniActionText: {
    fontSize: 12,
    fontWeight: '900',
  },
  miniActionTextPrimary: {
    color: '#ffffff',
  },
  miniActionTextGhost: {
    color: '#1d4ed8',
  },
  formGrid: {
    gap: 12,
  },
  formGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  inputGroup: {
    flex: 1,
    minWidth: 220,
  },
  inputGroupFull: {
    width: '100%',
  },
  inputLabel: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 6,
  },
  input: {
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  inputReadonly: {
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    color: '#334155',
  },
  availabilityList: {
    gap: 9,
  },
  availabilityRow: {
    minHeight: 66,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#eef2f7',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  availabilityIcon: {
    height: 34,
    width: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  availabilityIconActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  availabilityIconInactive: {
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
  },
  availabilityIconText: {
    fontSize: 10,
    fontWeight: '900',
  },
  availabilityIconTextActive: {
    color: '#1d4ed8',
  },
  availabilityIconTextInactive: {
    color: '#64748b',
  },
  availabilityCopy: {
    flex: 1,
    minWidth: 0,
  },
  availabilitySelectGrid: {
    gap: 8,
  },
  selectControlGroup: {
    gap: 5,
  },
  selectControlLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  selectControl: {
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingLeft: 11,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectControlDisabled: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  selectControlText: {
    flex: 1,
    minWidth: 0,
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '900',
  },
  selectControlTextDisabled: {
    color: '#94a3b8',
  },
  selectChevron: {
    height: 14,
    width: 14,
    position: 'relative',
    flexShrink: 0,
  },
  selectChevronLeft: {
    position: 'absolute',
    top: 6,
    left: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#64748b',
    transform: [{ rotate: '45deg' }],
  },
  selectChevronRight: {
    position: 'absolute',
    top: 6,
    right: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#64748b',
    transform: [{ rotate: '-45deg' }],
  },
  availabilityDay: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  availabilityHours: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
    marginTop: 2,
  },
  availabilityStatus: {
    alignItems: 'flex-end',
    gap: 6,
  },
  choicePickerOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  choicePickerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  choicePickerPanel: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '82%',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    padding: 14,
    boxShadow: '0 18px 42px rgba(15, 23, 42, 0.24)',
  },
  choicePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  choicePickerHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  choicePickerTitle: {
    color: '#0f172a',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  choicePickerSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  choicePickerClose: {
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  choicePickerCloseIcon: {
    height: 16,
    width: 16,
    position: 'relative',
  },
  choicePickerCloseLine: {
    position: 'absolute',
    top: 7,
    left: 2,
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#334155',
  },
  choicePickerCloseLineLeft: {
    transform: [{ rotate: '45deg' }],
  },
  choicePickerCloseLineRight: {
    transform: [{ rotate: '-45deg' }],
  },
  choicePickerList: {
    marginTop: 10,
  },
  choicePickerListContent: {
    gap: 6,
    paddingBottom: 2,
  },
  choiceOption: {
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  choiceOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
    boxShadow: '0 6px 14px rgba(37, 99, 235, 0.1)',
  },
  choiceOptionMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  choiceOptionAccent: {
    height: 18,
    width: 3,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  choiceOptionAccentSelected: {
    backgroundColor: '#2563eb',
  },
  choiceOptionText: {
    flex: 1,
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  choiceOptionTextSelected: {
    color: '#1d4ed8',
    fontWeight: '900',
  },
  choiceOptionCheck: {
    height: 20,
    width: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
  },
  choiceOptionCheckLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  choiceOptionCheckShort: {
    width: 6,
    left: 5,
    top: 10,
    transform: [{ rotate: '45deg' }],
  },
  choiceOptionCheckLong: {
    width: 10,
    right: 4,
    top: 8,
    transform: [{ rotate: '-45deg' }],
  },
  statusPill: {
    minHeight: 24,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillActive: {
    backgroundColor: '#dcfce7',
    borderColor: '#bbf7d0',
  },
  statusPillInactive: {
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '900',
  },
  statusPillTextActive: {
    color: '#15803d',
  },
  statusPillTextInactive: {
    color: '#64748b',
  },
  accountList: {
    gap: 10,
  },
  accountRow: {
    minHeight: 70,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#eef2f7',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  accountCopy: {
    flex: 1,
    minWidth: 0,
  },
  accountLabel: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  accountHelper: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  accountControl: {
    alignItems: 'flex-end',
    gap: 6,
  },
});
