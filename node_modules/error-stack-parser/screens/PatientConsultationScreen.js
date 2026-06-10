import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import ChatBox from '../components/ChatBox';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import PatientInfoCard from '../components/PatientInfoCard';
import SectionCard from '../components/SectionCard';
import SOAPInput from '../components/SOAPInput';
import StatusBadge from '../components/StatusBadge';
import TopSegmentTabs from '../components/TopSegmentTabs';

const segmentTabs = [
  { key: 'info', label: 'Info' },
  { key: 'request', label: 'Request' },
  { key: 'triage', label: 'Triage' },
  { key: 'records', label: 'Records' },
  { key: 'soap', label: 'Notes' },
  { key: 'history', label: 'History' },
  { key: 'prescription', label: 'Prescription' },
  { key: 'labs', label: 'Lab Requests' },
  { key: 'certificate', label: 'Med Certificate' },
  { key: 'chat', label: 'Chat' },
];

const labTestColumns = [
  [
    'Complete Blood Count (CBC)',
    'Lipid Profile',
    'HbA1c',
    'Kidney Function Test (KFT)',
    'Chest X-Ray',
    'Ultrasound',
    'Hepatitis B Surface Antigen',
    'Pregnancy Test',
  ],
  [
    'Urinalysis',
    'Blood Glucose (FBS)',
    'Liver Function Test (LFT)',
    'Thyroid Function Test',
    'ECG (Electrocardiogram)',
    'COVID-19 RT-PCR',
    'Stool Examination',
  ],
];

const commonLabTests = labTestColumns.flat();

const frequencyOptions = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 4 hours',
  'Every 6 hours',
  'Every 8 hours',
  'As needed',
];

function normalizeSoapNotes(soapNotes = {}) {
  return {
    subjective: soapNotes.subjective || '',
    objective: soapNotes.objective || '',
    assessment: soapNotes.assessment || '',
    plan: soapNotes.plan || '',
  };
}

function makeDraftMedication() {
  return {
    id: `rx-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  };
}

function clonePrescriptions(prescriptions = []) {
  return prescriptions.map((medication, index) => ({
    ...medication,
    id: medication.id || `rx-draft-${Date.now()}-${index}`,
  }));
}

function getPatientCertificate(patient) {
  return (
    patient.medicalCertificates?.[0] || {
      id: 'draft-certificate',
      patientName: patient.name,
      diagnosis: '',
      restDays: '',
      notes: '',
    }
  );
}

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function Detail({ label, value }) {
  return (
    <View style={styles.detailBox}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function FieldInput({ label, value, onChangeText, placeholder, keyboardType, multiline, editable = true }) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.fieldInput, multiline && styles.multilineInput, !editable && styles.disabledInput]}
      />
    </View>
  );
}

function makeLabRequest(testName, instructions = '') {
  const slug = testName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  return {
    id: `lab-${Date.now()}-${slug}`,
    testName,
    reason: 'Requested during consultation',
    priority: 'Routine',
    notes: instructions,
  };
}

function LabTestOption({ label, selected, onToggle }) {
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onToggle}
      style={styles.labTestOption}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
    >
      <View style={[styles.labCheckbox, selected && styles.labCheckboxSelected]}>
        {selected ? (
          <View style={styles.labCheckMark}>
            <View style={[styles.labCheckLine, styles.labCheckShort]} />
            <View style={[styles.labCheckLine, styles.labCheckLong]} />
          </View>
        ) : null}
      </View>
      <Text style={styles.labOptionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function TrashIcon() {
  return (
    <View style={styles.trashIcon}>
      <View style={styles.trashHandle} />
      <View style={styles.trashLid} />
      <View style={styles.trashCan}>
        <View style={styles.trashCanLine} />
        <View style={styles.trashCanLine} />
      </View>
    </View>
  );
}

export default function PatientConsultationScreen({
  doctor,
  patient,
  initialSegment = 'info',
  onSegmentChange,
  onUpdatePatient,
  onUpdatePatientStatus,
  onCompleteConsultation,
}) {
  const { height: windowHeight } = useWindowDimensions();
  const [activeSegment, setActiveSegment] = useState(initialSegment);
  const [elapsedSeconds, setElapsedSeconds] = useState(4);
  const [customLabTestName, setCustomLabTestName] = useState('');
  const [openFrequencyMedicationId, setOpenFrequencyMedicationId] = useState(null);
  const [soapDraft, setSoapDraft] = useState(() => normalizeSoapNotes(patient.soapNotes));
  const [prescriptionDrafts, setPrescriptionDrafts] = useState(() => clonePrescriptions(patient.prescriptions));
  const [certificateDraft, setCertificateDraft] = useState(() => getPatientCertificate(patient));
  const frequencyPickerListMaxHeight = Math.min(360, Math.max(220, windowHeight - 260));

  useEffect(() => {
    setActiveSegment(initialSegment);
    setOpenFrequencyMedicationId(null);
  }, [initialSegment, patient.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [patient.id]);

  useEffect(() => {
    setSoapDraft(normalizeSoapNotes(patient.soapNotes));
    setPrescriptionDrafts(clonePrescriptions(patient.prescriptions));
    setCertificateDraft(getPatientCertificate(patient));
  }, [patient.id]);

  useEffect(() => {
    setSoapDraft(normalizeSoapNotes(patient.soapNotes));
  }, [patient.soapNotes]);

  useEffect(() => {
    setPrescriptionDrafts(clonePrescriptions(patient.prescriptions));
  }, [patient.prescriptions]);

  useEffect(() => {
    setCertificateDraft(getPatientCertificate(patient));
  }, [patient.medicalCertificates, patient.name]);

  const changeSegment = (segment) => {
    setActiveSegment(segment);
    setOpenFrequencyMedicationId(null);
    if (onSegmentChange) {
      onSegmentChange(segment);
    }
  };

  const updateSoap = (field, value) => {
    setSoapDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  };

  const confirmSoap = () => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      soapNotes: {
        ...currentPatient.soapNotes,
        ...soapDraft,
      },
    }));
    Alert.alert('Consultation notes saved', 'The updated notes have been saved.');
  };

  const confirmPrescription = () => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      prescriptions: clonePrescriptions(prescriptionDrafts),
    }));
    setOpenFrequencyMedicationId(null);
    Alert.alert('Prescription saved', 'The prescription changes have been saved.');
  };

  const addMedication = () => {
    setPrescriptionDrafts((currentDrafts) => [
      ...currentDrafts,
      makeDraftMedication(),
    ]);
  };

  const updateMedication = (medicationId, patch) => {
    setPrescriptionDrafts((currentDrafts) =>
      currentDrafts.map((medication) =>
        medication.id === medicationId ? { ...medication, ...patch } : medication
      )
    );
  };

  const removeMedication = (medicationId) => {
    setPrescriptionDrafts((currentDrafts) =>
      currentDrafts.filter((medication) => medication.id !== medicationId)
    );

    if (openFrequencyMedicationId === medicationId) {
      setOpenFrequencyMedicationId(null);
    }
  };

  const selectFrequency = (medicationId, frequency) => {
    updateMedication(medicationId, { frequency });
    setOpenFrequencyMedicationId(null);
  };

  const toggleLabRequest = (testName) => {
    onUpdatePatient(patient.id, (currentPatient) => {
      const hasRequest = currentPatient.labRequests.some((lab) => lab.testName === testName);

      return {
        ...currentPatient,
        labRequests: hasRequest
          ? currentPatient.labRequests.filter((lab) => lab.testName !== testName)
          : [
              ...currentPatient.labRequests,
              makeLabRequest(testName, currentPatient.labRequestInstructions || ''),
            ],
      };
    });
  };

  const addCustomLabRequest = () => {
    const testName = customLabTestName.trim();

    if (!testName) {
      Alert.alert('Custom test required', 'Enter a laboratory test name before adding.');
      return;
    }

    const alreadyAdded = patient.labRequests.some(
      (lab) => lab.testName.toLowerCase() === testName.toLowerCase()
    );

    if (alreadyAdded) {
      Alert.alert('Already added', `${testName} is already in the laboratory requests.`);
      return;
    }

    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequests: [
        ...currentPatient.labRequests,
        makeLabRequest(testName, currentPatient.labRequestInstructions || ''),
      ],
    }));
    setCustomLabTestName('');
  };

  const removeLabRequest = (testName) => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequests: currentPatient.labRequests.filter((lab) => lab.testName !== testName),
    }));
  };

  const updateLabInstructions = (value) => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequestInstructions: value,
    }));
  };

  const updateCertificate = (patch) => {
    setCertificateDraft((currentDraft) => ({
      ...currentDraft,
      id: currentDraft.id || `cert-${Date.now()}`,
      patientName: patient.name,
      ...patch,
    }));
  };

  const confirmCertificate = () => {
    onUpdatePatient(patient.id, (currentPatient) => {
      const existingCertificate =
        currentPatient.medicalCertificates[0] || {
          id: `cert-${Date.now()}`,
          patientName: currentPatient.name,
          diagnosis: '',
          restDays: '',
          notes: '',
        };

      return {
        ...currentPatient,
        medicalCertificates: [{ ...existingCertificate, ...certificateDraft, patientName: currentPatient.name }],
      };
    });
    Alert.alert('Medical certificate saved', 'The certificate changes have been saved.');
  };

  const generateCertificate = () => {
    setCertificateDraft({
      ...certificateDraft,
      id: certificateDraft.id || `cert-${Date.now()}`,
      patientName: patient.name,
      diagnosis: certificateDraft.diagnosis || 'Acute headache under evaluation',
      restDays: certificateDraft.restDays || '2',
      notes:
        certificateDraft.notes ||
        'Patient is advised to rest, hydrate, and return for follow-up if symptoms persist.',
    });
    Alert.alert('Medical certificate ready', 'Review the draft and tap Confirm to save.');
  };

  const sendMessage = (text) => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      messages: [
        ...currentPatient.messages,
        {
          id: `msg-${Date.now()}`,
          type: 'doctor',
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
  };

  const approveRequest = () => {
    onUpdatePatientStatus(patient.id, 'In Consultation', {
      consultationRequestStatus: 'Approved',
      requestDecisionNote: 'Approved by the doctor for active consultation.',
    });
    Alert.alert('Request approved', `${patient.name} is now marked In Consultation.`);
  };

  const rejectRequest = () => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      status: currentPatient.status === 'Completed' ? currentPatient.status : 'Waiting',
      consultationRequestStatus: 'Rejected',
      requestDecisionNote: 'Rejected by the doctor. Patient needs queue review before consultation.',
      messages: [
        ...currentPatient.messages,
        {
          id: `reject-${Date.now()}`,
          type: 'system',
          text: 'Consultation request was rejected by the doctor.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
    Alert.alert('Request rejected', `${patient.name} has been marked for queue review.`);
  };

  const requestRecords = () => {
    Alert.alert('Records requested', 'A secure records request has been sent to the patient.');
  };

  const viewCompleteHistory = () => {
    Alert.alert('Complete medical history', 'Past consultations, treatments and records are ready to review.');
  };

  const renderRequest = () => (
    <SectionCard title="Consultation Request" subtitle="Approve or reject assigned patient requests">
      <View style={styles.requestSummary}>
        <View style={styles.requestSummaryTop}>
          <Text style={styles.requestTitle}>Current request status</Text>
          <StatusBadge status={patient.consultationRequestStatus || 'Pending'} compact />
        </View>
        <Text style={styles.paragraph}>{patient.requestDecisionNote || 'Awaiting doctor decision.'}</Text>
      </View>

      <View style={styles.requestActions}>
        <ActionButton
          title="Approve Request"
          onPress={approveRequest}
          tone="success"
          disabled={patient.consultationRequestStatus === 'Approved' || patient.status === 'Completed'}
          style={styles.requestButton}
        />
        <ActionButton
          title="Reject Request"
          onPress={rejectRequest}
          tone="danger"
          disabled={patient.consultationRequestStatus === 'Rejected' || patient.status === 'Completed'}
          style={styles.requestButton}
        />
      </View>

      <Text style={styles.helperText}>
        Approving moves the patient to In Consultation. Rejecting marks the request for queue review.
      </Text>
    </SectionCard>
  );

  const renderTriage = () => (
    <SectionCard title="Triage Notes From Nurse" subtitle={`Triaged at ${patient.triagedTime}`}>
      <Text style={styles.groupTitle}>Patient Submitted Concern</Text>
      <Text style={styles.paragraph}>{patient.complaint}</Text>

      <Text style={styles.groupTitle}>Original Complaint</Text>
      <Text style={styles.paragraph}>{patient.complaint}</Text>

      <Text style={styles.groupTitle}>Vital Signs</Text>
      <View style={styles.detailGrid}>
        <Detail label="Blood Pressure" value={patient.vitalSigns.bloodPressure} />
        <Detail label="Heart Rate" value={patient.vitalSigns.heartRate} />
        <Detail label="Temperature" value={patient.vitalSigns.temperature} />
        <Detail label="Oxygen Saturation" value={patient.vitalSigns.oxygenSaturation} />
      </View>

      <Text style={styles.groupTitle}>Nurse Notes</Text>
      <Text style={styles.paragraph}>{patient.nurseNotes}</Text>
    </SectionCard>
  );

  const renderRecords = () => (
    <SectionCard
      title="Medical Records Access"
      subtitle="Past consultations, treatments and records"
    >
      {patient.recordsShared ? (
        <View style={styles.recordsBox}>
          <Text style={styles.recordsTitle}>Complete medical history is available</Text>
          {patient.medicalHistory.map((item) => (
            <Text key={item} style={styles.historyLine}>
              {item}
            </Text>
          ))}
        </View>
      ) : (
        <EmptyState
          title="No medical records shared yet"
          subtitle="Request access from the patient to review prior consultations, treatments and records."
          actionLabel="Request Records from Patient"
          onAction={requestRecords}
        />
      )}
      <ActionButton
        title="View Complete Medical History"
        onPress={viewCompleteHistory}
        tone="ghost"
        style={styles.fullHistoryButton}
      />
    </SectionCard>
  );

  const renderSoap = () => (
    <SectionCard
      title="Consultation Notes"
      subtitle="SOAP documentation for this visit"
    >
      <SOAPInput
        label="Subjective"
        value={soapDraft.subjective}
        onChangeText={(value) => updateSoap('subjective', value)}
        placeholder="Patient's reported symptoms and history..."
      />
      <SOAPInput
        label="Objective"
        value={soapDraft.objective}
        onChangeText={(value) => updateSoap('objective', value)}
        placeholder="Clinical findings, vital signs, examination results..."
      />
      <SOAPInput
        label="Assessment"
        value={soapDraft.assessment}
        onChangeText={(value) => updateSoap('assessment', value)}
        placeholder="Diagnosis and clinical impression..."
      />
      <SOAPInput
        label="Plan"
        value={soapDraft.plan}
        onChangeText={(value) => updateSoap('plan', value)}
        placeholder="Treatment plan, medications, follow-up..."
      />
      <ActionButton
        title="Confirm"
        onPress={confirmSoap}
        tone="success"
        style={styles.bottomConfirmButton}
      />
    </SectionCard>
  );

  const renderHistory = () => (
    <SectionCard title="Consultation History" subtitle="Past consultations, treatments and record summaries">
      {patient.consultationHistory.length === 0 ? (
        <EmptyState title="No consultation history yet" subtitle="Past consultations will appear here." />
      ) : (
        patient.consultationHistory.map((history) => (
          <View key={history.id} style={styles.historyCard}>
            <Text style={styles.historyDate}>{history.date}</Text>
            <Text style={styles.historyDiagnosis}>{history.diagnosis}</Text>
            <Text style={styles.historyMeta}>
              {history.doctor} - {history.department}
            </Text>
            <Text style={styles.historySummary}>{history.summary}</Text>
          </View>
        ))
      )}
    </SectionCard>
  );

  const renderPrescription = () => {
    const medications = prescriptionDrafts;

    return (
      <View style={styles.prescriptionScreen}>
        <View style={styles.prescriptionHeader}>
          <View style={styles.prescriptionTitleGroup}>
            <Text style={styles.prescriptionTitle}>Prescription</Text>
            <Text style={styles.prescriptionSubtitle}>Add medications for the patient</Text>
          </View>
          <View style={styles.prescriptionHeaderActions}>
            <TouchableOpacity activeOpacity={0.82} onPress={addMedication} style={styles.addMedicationButton}>
              <Text style={styles.addMedicationPlus}>+</Text>
              <Text style={styles.addMedicationText}>Add Medication</Text>
            </TouchableOpacity>
          </View>
        </View>

        {medications.length === 0 ? (
          <EmptyState
            title="No medications prescribed yet"
            subtitle="Click Add Medication to start"
            actionLabel="Add Medication"
            onAction={addMedication}
          />
        ) : (
          medications.map((medication, index) => {
            const frequencyOpen = openFrequencyMedicationId === medication.id;

            return (
              <View
                key={medication.id}
                style={[
                  styles.medicationFormCard,
                  frequencyOpen && styles.medicationFormCardActive,
                ]}
              >
                <View style={styles.medicationFormHeader}>
                  <Text style={styles.medicationFormTitle}>Medication #{index + 1}</Text>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    onPress={() => removeMedication(medication.id)}
                    style={styles.medicationRemoveButton}
                    accessibilityLabel={`Remove medication ${index + 1}`}
                  >
                    <TrashIcon />
                  </TouchableOpacity>
                </View>

                <View style={styles.medicationField}>
                  <Text style={styles.medicationFieldLabel}>Medication Name</Text>
                  <TextInput
                    value={medication.medicationName || ''}
                    onChangeText={(value) => updateMedication(medication.id, { medicationName: value })}
                    placeholder="e.g., Amoxicillin"
                    placeholderTextColor="#64748b"
                    style={styles.medicationInput}
                  />
                </View>

                <View style={styles.medicationInlineRow}>
                  <View style={styles.medicationHalfField}>
                    <Text style={styles.medicationFieldLabel}>Dosage</Text>
                    <TextInput
                      value={medication.dosage || ''}
                      onChangeText={(value) => updateMedication(medication.id, { dosage: value })}
                      placeholder="e.g., 500mg"
                      placeholderTextColor="#64748b"
                      style={styles.medicationInput}
                    />
                  </View>

                  <View style={[styles.medicationHalfField, styles.frequencyField]}>
                    <Text style={styles.medicationFieldLabel}>Frequency</Text>
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() =>
                        setOpenFrequencyMedicationId(frequencyOpen ? null : medication.id)
                      }
                      style={[
                        styles.frequencySelect,
                        frequencyOpen && styles.frequencySelectActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.frequencySelectText,
                          !medication.frequency && styles.frequencySelectPlaceholder,
                        ]}
                      >
                        {medication.frequency || 'Select frequency'}
                      </Text>
                      <View style={styles.frequencyChevron}>
                        <View style={styles.frequencyChevronLeft} />
                        <View style={styles.frequencyChevronRight} />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.medicationDurationField}>
                  <Text style={styles.medicationFieldLabel}>Duration</Text>
                  <TextInput
                    value={medication.duration || ''}
                    onChangeText={(value) => updateMedication(medication.id, { duration: value })}
                    placeholder="e.g., 7 days"
                    placeholderTextColor="#64748b"
                    style={styles.medicationInput}
                  />
                </View>

                <View style={styles.medicationField}>
                  <Text style={styles.medicationFieldLabel}>Special Instructions</Text>
                  <TextInput
                    value={medication.instructions || ''}
                    onChangeText={(value) => updateMedication(medication.id, { instructions: value })}
                    placeholder="e.g., Take with food"
                    placeholderTextColor="#64748b"
                    style={styles.medicationInput}
                  />
                </View>
              </View>
            );
          })
        )}
        <ActionButton
          title="Confirm"
          onPress={confirmPrescription}
          tone="success"
          style={styles.bottomConfirmButton}
        />
      </View>
    );
  };

  const renderFrequencyPicker = () => {
    const medication = prescriptionDrafts.find((item) => item.id === openFrequencyMedicationId);
    const medicationIndex = prescriptionDrafts.findIndex((item) => item.id === medication?.id);

    return (
      <Modal
        animationType="fade"
        transparent
        visible={Boolean(medication)}
        onRequestClose={() => setOpenFrequencyMedicationId(null)}
      >
        <View style={styles.frequencyPickerOverlay}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setOpenFrequencyMedicationId(null)}
            style={styles.frequencyPickerBackdrop}
          />
          <View style={styles.frequencyPickerPanel}>
            <View style={styles.frequencyPickerHeader}>
              <View style={styles.frequencyPickerHeaderCopy}>
                <Text style={styles.frequencyPickerTitle}>Frequency</Text>
                <Text style={styles.frequencyPickerSubtitle}>Medication #{medicationIndex + 1}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => setOpenFrequencyMedicationId(null)}
                style={styles.frequencyPickerClose}
                accessibilityLabel="Close frequency choices"
              >
                <View style={styles.frequencyPickerCloseIcon}>
                  <View style={[styles.frequencyPickerCloseLine, styles.frequencyPickerCloseLineLeft]} />
                  <View style={[styles.frequencyPickerCloseLine, styles.frequencyPickerCloseLineRight]} />
                </View>
              </TouchableOpacity>
            </View>

            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              style={[styles.frequencyPickerList, { maxHeight: frequencyPickerListMaxHeight }]}
              contentContainerStyle={styles.frequencyPickerListContent}
            >
              {frequencyOptions.map((frequency) => {
                const selected = medication?.frequency === frequency;

                return (
                  <TouchableOpacity
                    key={frequency}
                    activeOpacity={0.82}
                    onPress={() => medication && selectFrequency(medication.id, frequency)}
                    style={[styles.frequencyPickerOption, selected && styles.frequencyPickerOptionSelected]}
                  >
                    <View style={styles.frequencyPickerOptionMain}>
                      <View style={[styles.frequencyPickerAccent, selected && styles.frequencyPickerAccentSelected]} />
                      <Text
                        style={[
                          styles.frequencyPickerOptionText,
                          selected && styles.frequencyPickerOptionTextSelected,
                        ]}
                      >
                        {frequency}
                      </Text>
                    </View>
                    {selected ? (
                      <View style={styles.frequencyPickerCheck}>
                        <View style={[styles.frequencyPickerCheckLine, styles.frequencyPickerCheckShort]} />
                        <View style={[styles.frequencyPickerCheckLine, styles.frequencyPickerCheckLong]} />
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
  };

  const renderLabs = () => {
    const selectedLabNames = new Set(patient.labRequests.map((lab) => lab.testName));
    const selectedLabRequests = patient.labRequests;

    return (
      <View style={styles.labRequestScreen}>
        <View style={styles.labIntro}>
          <Text style={styles.labPageTitle}>Laboratory Requests</Text>
          <Text style={styles.labPageSubtitle}>Select tests to be performed</Text>
        </View>

        <View style={styles.labPanel}>
          <Text style={styles.labPanelTitle}>Common Laboratory Tests</Text>
          <View style={styles.labTestsGrid}>
            {labTestColumns.map((column, columnIndex) => (
              <View key={`lab-column-${columnIndex}`} style={styles.labTestsColumn}>
                {column.map((testName) => (
                  <LabTestOption
                  
                    key={testName}
                    label={testName}
                    selected={selectedLabNames.has(testName)}
                    onToggle={() => toggleLabRequest(testName)}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.labPanel}>
          <Text style={styles.labPanelTitle}>Add Custom Test</Text>
          <View style={styles.customTestRow}>
            <TextInput
              value={customLabTestName}
              onChangeText={setCustomLabTestName}
              placeholder="Enter custom test name"
              placeholderTextColor="#94a3b8"
              returnKeyType="done"
              onSubmitEditing={addCustomLabRequest}
              style={styles.customTestInput}
            />
            <TouchableOpacity activeOpacity={0.82} onPress={addCustomLabRequest} style={styles.customTestButton}>
              <Text style={styles.customTestButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedLabRequests.length > 0 ? (
          <View style={styles.labPanel}>
            <Text style={styles.labPanelTitle}>Selected Tests</Text>
            <View style={styles.selectedTestsList}>
              {selectedLabRequests.map((lab) => (
                <View key={lab.id} style={styles.selectedTestRow}>
                  <Text style={styles.selectedTestName}>{lab.testName}</Text>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    onPress={() => removeLabRequest(lab.testName)}
                    style={styles.selectedTestRemove}
                    accessibilityLabel={`Remove ${lab.testName}`}
                  >
                    <TrashIcon />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.labInstructionsGroup}>
          <Text style={styles.labInstructionsLabel}>Additional Instructions</Text>
          <TextInput
            value={patient.labRequestInstructions || ''}
            onChangeText={updateLabInstructions}
            placeholder="Add any special instructions for the laboratory..."
            placeholderTextColor="#64748b"
            multiline
            textAlignVertical="top"
            style={styles.labInstructionsInput}
          />
        </View>
      </View>
    );
  };

  const renderCertificate = () => {
    const activeCertificate = certificateDraft;

    return (
      <SectionCard
        title="Medical Certificate"
        subtitle="Prepare a printable patient certificate"
        action={
          <View style={styles.certificateActionGroup}>
            <ActionButton
              title="Generate Medical Certificate"
              onPress={generateCertificate}
              tone="success"
              style={styles.smallAction}
            />
          </View>
        }
      >
        <FieldInput label="Patient Name" value={patient.name} editable={false} placeholder="" />
        <FieldInput
          label="Diagnosis"
          value={activeCertificate.diagnosis}
          onChangeText={(value) => updateCertificate({ diagnosis: value })}
          placeholder="Enter diagnosis"
        />
        <FieldInput
          label="Recommended Rest Days"
          value={activeCertificate.restDays}
          onChangeText={(value) => updateCertificate({ restDays: value })}
          placeholder="Example: 2"
          keyboardType="number-pad"
        />
        <FieldInput
          label="Doctor Notes"
          value={activeCertificate.notes}
          onChangeText={(value) => updateCertificate({ notes: value })}
          placeholder="Add advice, work restrictions, or follow-up notes"
          multiline
        />

        <View style={styles.previewCard}>
          <Text style={styles.previewKicker}>Medical Certificate Preview</Text>
          <Text style={styles.previewTitle}>{patient.name}</Text>
          <Text style={styles.previewLine}>Diagnosis: {activeCertificate.diagnosis || 'Pending diagnosis'}</Text>
          <Text style={styles.previewLine}>Rest Days: {activeCertificate.restDays || 'Not set'}</Text>
          <Text style={styles.previewLine}>{activeCertificate.notes || 'Doctor notes will appear here.'}</Text>
        </View>
        <ActionButton
          title="Confirm"
          onPress={confirmCertificate}
          tone="success"
          style={styles.bottomConfirmButton}
        />
      </SectionCard>
    );
  };

  const renderChat = () => (
    <SectionCard title="Patient Communication" subtitle={`Started consultation with ${patient.name}`}>
      <ChatBox messages={patient.messages} onSend={sendMessage} />
    </SectionCard>
  );

  const renderActiveSegment = () => {
    if (activeSegment === 'request') {
      return renderRequest();
    }

    if (activeSegment === 'triage') {
      return renderTriage();
    }

    if (activeSegment === 'records') {
      return renderRecords();
    }

    if (activeSegment === 'soap') {
      return renderSoap();
    }

    if (activeSegment === 'history') {
      return renderHistory();
    }

    if (activeSegment === 'prescription') {
      return renderPrescription();
    }

    if (activeSegment === 'labs') {
      return renderLabs();
    }

    if (activeSegment === 'certificate') {
      return renderCertificate();
    }

    if (activeSegment === 'chat') {
      return renderChat();
    }

    return <PatientInfoCard patient={patient} />;
  };

  return (
    <View style={styles.screen}>
      <Header doctor={doctor} />
      <ScrollView
        contentContainerStyle={styles.pageContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.patientHeader}>
          <View style={styles.patientTopRow}>
            <View style={styles.patientAvatar}>
              <Text style={styles.patientAvatarText}>{patient.initials}</Text>
            </View>
            <View style={styles.patientMain}>
              <Text style={styles.patientName}>{patient.name}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.patientMeta}>{patient.specialty}</Text>
                <Text style={styles.metaDot}>-</Text>
                <Text style={styles.patientMeta}>{patient.consultationType}</Text>
              </View>
            </View>
            <StatusBadge status={patient.status} compact />
          </View>

          <View style={styles.requestBadgeRow}>
            <Text style={styles.requestBadgeLabel}>Request</Text>
            <StatusBadge status={patient.consultationRequestStatus || 'Pending'} compact />
          </View>

          <View style={styles.consultInfoRow}>
            <View style={styles.timerCard}>
              <Text style={styles.timerLabel}>Duration</Text>
              <Text style={styles.timerValue}>{formatTimer(elapsedSeconds)}</Text>
            </View>
            <View style={styles.videoPill}>
              <Text style={styles.videoPillText}>Video Ready</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <ActionButton
              title="Start Video Call"
              onPress={() => Alert.alert('Video call', `Starting secure call with ${patient.name}.`)}
              style={styles.headerActionButton}
            />
            <ActionButton
              title="Complete Consultation"
              onPress={() => onCompleteConsultation(patient.id)}
              tone="success"
              disabled={patient.status === 'Completed'}
              style={styles.headerActionButton}
            />
          </View>
        </View>

        <View style={styles.tabsShell}>
          <TopSegmentTabs tabs={segmentTabs} activeTab={activeSegment} onChange={changeSegment} />
        </View>

        <View style={styles.content}>{renderActiveSegment()}</View>
      </ScrollView>
      {renderFrequencyPicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  pageContent: {
    paddingBottom: 24,
  },
  patientHeader: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 16,
    zIndex: 3,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
  },
  patientTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  patientAvatar: {
    height: 50,
    width: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    borderWidth: 1,
    borderColor: '#1d4ed8',
  },
  patientAvatarText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  patientMain: {
    flex: 1,
  },
  patientName: {
    color: '#0f172a',
    fontSize: 19,
    fontWeight: '900',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  patientMeta: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
  },
  metaDot: {
    color: '#94a3b8',
    fontSize: 13,
  },
  requestBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  requestBadgeLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  consultInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  timerCard: {
    minWidth: 104,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  timerLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
  },
  timerValue: {
    color: '#0f172a',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  videoPill: {
    borderRadius: 999,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  videoPillText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '900',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  headerActionButton: {
    flex: 1,
  },
  tabsShell: {
    backgroundColor: '#f5f7fb',
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    zIndex: 2,
  },
  content: {
    padding: 18,
    paddingBottom: 0,
    zIndex: 1,
  },
  groupTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 8,
  },
  paragraph: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 10,
  },
  requestSummary: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
    padding: 14,
    marginBottom: 12,
  },
  requestSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  requestTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  requestActions: {
    flexDirection: 'row',
    gap: 10,
  },
  requestButton: {
    flex: 1,
  },
  helperText: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },
  detailBox: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 12,
  },
  detailLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 5,
  },
  smallAction: {
    minHeight: 38,
    paddingHorizontal: 10,
  },
  bottomConfirmButton: {
    width: '100%',
    marginTop: 6,
    minHeight: 48,
    borderRadius: 14,
  },
  prescriptionScreen: {
    gap: 14,
  },
  prescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  prescriptionHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
  },
  prescriptionTitleGroup: {
    flex: 1,
    minWidth: 180,
  },
  prescriptionTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  prescriptionSubtitle: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  addMedicationButton: {
    minHeight: 38,
    borderRadius: 8,
    backgroundColor: '#030712',
    borderWidth: 1,
    borderColor: '#030712',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addMedicationPlus: {
    color: '#ffffff',
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '500',
  },
  addMedicationText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  medicationFormCard: {
    position: 'relative',
    zIndex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 10,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.04)',
  },
  medicationFormCardActive: {
    zIndex: 30,
  },
  medicationFormHeader: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  medicationFormTitle: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '900',
  },
  medicationRemoveButton: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medicationField: {
    width: '100%',
  },
  medicationFieldLabel: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 4,
  },
  medicationInput: {
    minHeight: 34,
    borderRadius: 8,
    backgroundColor: '#f1f1f4',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 13,
  },
  medicationInlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  medicationHalfField: {
    flex: 1,
    minWidth: 0,
  },
  medicationDurationField: {
    width: '48%',
    minWidth: 140,
  },
  frequencyField: {
    position: 'relative',
    zIndex: 40,
  },
  frequencySelect: {
    minHeight: 34,
    borderRadius: 8,
    backgroundColor: '#f1f1f4',
    paddingLeft: 12,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  frequencySelectActive: {
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#f8fafc',
  },
  frequencySelectText: {
    flex: 1,
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700',
  },
  frequencySelectPlaceholder: {
    color: '#64748b',
  },
  frequencyChevron: {
    height: 14,
    width: 14,
    position: 'relative',
  },
  frequencyChevronLeft: {
    position: 'absolute',
    top: 6,
    left: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#94a3b8',
    transform: [{ rotate: '45deg' }],
  },
  frequencyChevronRight: {
    position: 'absolute',
    top: 6,
    right: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#94a3b8',
    transform: [{ rotate: '-45deg' }],
  },
  frequencyPickerOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  frequencyPickerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  frequencyPickerPanel: {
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
  frequencyPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  frequencyPickerHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  frequencyPickerTitle: {
    color: '#0f172a',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  frequencyPickerSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  frequencyPickerClose: {
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  frequencyPickerCloseIcon: {
    height: 16,
    width: 16,
    position: 'relative',
  },
  frequencyPickerCloseLine: {
    position: 'absolute',
    top: 7,
    left: 2,
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#334155',
  },
  frequencyPickerCloseLineLeft: {
    transform: [{ rotate: '45deg' }],
  },
  frequencyPickerCloseLineRight: {
    transform: [{ rotate: '-45deg' }],
  },
  frequencyPickerList: {
    marginTop: 10,
  },
  frequencyPickerListContent: {
    alignItems: 'stretch',
    gap: 6,
    paddingBottom: 2,
  },
  frequencyPickerOption: {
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
  frequencyPickerOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
    boxShadow: '0 6px 14px rgba(37, 99, 235, 0.1)',
  },
  frequencyPickerOptionMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  frequencyPickerAccent: {
    height: 18,
    width: 3,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  frequencyPickerAccentSelected: {
    backgroundColor: '#2563eb',
  },
  frequencyPickerOptionText: {
    flex: 1,
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  frequencyPickerOptionTextSelected: {
    color: '#1d4ed8',
    fontWeight: '900',
  },
  frequencyPickerCheck: {
    height: 20,
    width: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
  },
  frequencyPickerCheckLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  frequencyPickerCheckShort: {
    width: 6,
    left: 5,
    top: 10,
    transform: [{ rotate: '45deg' }],
  },
  frequencyPickerCheckLong: {
    width: 10,
    right: 4,
    top: 8,
    transform: [{ rotate: '-45deg' }],
  },
  fullHistoryButton: {
    marginTop: 12,
  },
  recordsBox: {
    borderRadius: 18,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    padding: 14,
  },
  recordsTitle: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 8,
  },
  historyLine: {
    color: '#14532d',
    fontSize: 14,
    lineHeight: 21,
  },
  labRequestScreen: {
    gap: 22,
  },
  labIntro: {
    gap: 4,
  },
  labPageTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  labPageSubtitle: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
  },
  labPanel: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    padding: 14,
    gap: 16,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.04)',
  },
  labPanelTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  labTestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 12,
  },
  labTestsColumn: {
    flex: 1,
    flexBasis: '46%',
    minWidth: 138,
    gap: 4,
  },
  labTestOption: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 5,
  },
  labCheckbox: {
    height: 16,
    width: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  labCheckboxSelected: {
    borderColor: '#020617',
    backgroundColor: '#020617',
  },
  labCheckMark: {
    height: 10,
    width: 10,
    position: 'relative',
  },
  labCheckLine: {
    position: 'absolute',
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  labCheckShort: {
    height: 5,
    width: 2,
    left: 2,
    top: 4,
    transform: [{ rotate: '-45deg' }],
  },
  labCheckLong: {
    height: 9,
    width: 2,
    left: 6,
    top: 1,
    transform: [{ rotate: '45deg' }],
  },
  labOptionLabel: {
    flex: 1,
    color: '#0f172a',
    fontSize: 12,
    lineHeight: 17,
  },
  customTestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customTestInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 13,
  },
  customTestButton: {
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: '#030712',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customTestButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  selectedTestsList: {
    gap: 8,
  },
  selectedTestRow: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 4,
    backgroundColor: '#eff6ff',
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 10,
  },
  selectedTestName: {
    flex: 1,
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 18,
  },
  selectedTestRemove: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashIcon: {
    height: 18,
    width: 18,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  trashHandle: {
    height: 2,
    width: 6,
    borderRadius: 1,
    backgroundColor: '#ef4444',
    marginBottom: 1,
  },
  trashLid: {
    height: 2,
    width: 13,
    borderRadius: 1,
    backgroundColor: '#ef4444',
    marginBottom: 1,
  },
  trashCan: {
    height: 12,
    width: 10,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: '#ef4444',
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 2,
  },
  trashCanLine: {
    height: 7,
    width: 1,
    borderRadius: 1,
    backgroundColor: '#ef4444',
  },
  labInstructionsGroup: {
    gap: 8,
  },
  labInstructionsLabel: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  labInstructionsInput: {
    minHeight: 62,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 19,
  },
  historyCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    backgroundColor: '#ffffff',
    padding: 14,
    marginBottom: 10,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
  },
  historyDate: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '900',
  },
  historyDiagnosis: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 5,
  },
  historyMeta: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  historySummary: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  certificateActionGroup: {
    alignItems: 'stretch',
    gap: 8,
  },
  fieldWrapper: {
    marginBottom: 13,
  },
  fieldLabel: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 7,
  },
  fieldInput: {
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 14,
  },
  disabledInput: {
    color: '#64748b',
    backgroundColor: '#f1f5f9',
  },
  multilineInput: {
    minHeight: 96,
    paddingTop: 12,
    paddingBottom: 12,
  },
  previewCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
    padding: 15,
    marginTop: 5,
  },
  previewKicker: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  previewTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 7,
  },
  previewLine: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 3,
  },
});
