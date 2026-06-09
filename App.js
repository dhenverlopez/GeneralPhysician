import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { mockPatients } from './data/mockPatients';
import { mockBillingItems } from './data/mockBillingItems';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import AssignedPatientsScreen from './screens/AssignedPatientsScreen';
import PatientConsultationScreen from './screens/PatientConsultationScreen';
import ReferralsScreen from './screens/ReferralsScreen';
import BillingScreen from './screens/BillingScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomTabBar from './components/BottomTabBar';
import { apiConfig, doctorDashboardApi } from './services/api';

const initialDoctor = {
  name: 'Dr. Adrian Reyes',
  firstName: 'Adrian',
  lastName: 'Reyes',
  initials: 'AR',
  specialty: 'General Physician',
  hospital: 'MediCare Queue Clinic',
  clinicFacility: 'MediCare Queue Clinic',
  contact: '+63 917 222 3344',
  mobileNumber: '+63 917 222 3344',
  email: 'adrian.reyes@okiedoc.com',
  licenseNumber: 'MD-2021-12345',
  status: 'Available',
  accountStatus: 'Active',
  directBookingsEnabled: true,
  availability: [
    { id: 'weekday', day: 'Monday - Friday', hours: '8:00 AM - 5:00 PM', active: true },
    { id: 'saturday', day: 'Saturday', hours: '9:00 AM - 1:00 PM', active: true },
    { id: 'sunday', day: 'Sunday', hours: 'Closed', active: false },
  ],
};

function makeSystemMessage(text) {
  return {
    id: `sys-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    type: 'system',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

function makeConsultationHistoryEntry(patient, doctor) {
  const diagnosis = patient.soapNotes.assessment || 'General physician consultation';
  const summary =
    patient.soapNotes.plan ||
    patient.soapNotes.subjective ||
    patient.complaint ||
    'Consultation completed by the general physician.';

  return {
    id: `hist-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    date: new Date().toISOString().slice(0, 10),
    doctor: doctor.name,
    department: doctor.specialty,
    diagnosis,
    summary,
  };
}

function persistApiCall(apiPromise, actionLabel) {
  apiPromise.catch((error) => {
    console.warn(`${actionLabel} API sync failed: ${error.message}`);
  });
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [doctor, setDoctor] = useState(initialDoctor);
  const [patients, setPatients] = useState(mockPatients);
  const [billingItems, setBillingItems] = useState(mockBillingItems);
  const [selectedPatientId, setSelectedPatientId] = useState(mockPatients[0].id);
  const [consultationSegment, setConsultationSegment] = useState('info');
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

  const selectedPatient = useMemo(() => {
    return patients.find((patient) => patient.id === selectedPatientId) || patients[0];
  }, [patients, selectedPatientId]);

  const handleLogin = async (identifier, password) => {
    try {
      const session = await doctorDashboardApi.login({ identifier, password });
      const nextPatients = session.patients && session.patients.length > 0 ? session.patients : mockPatients;

      setDoctor(session.doctor || initialDoctor);
      setPatients(nextPatients);
      setBillingItems(session.billingItems || mockBillingItems);
      setSelectedPatientId(nextPatients[0].id);
      setIsLoggedIn(true);
    } catch (error) {
      console.warn(`Login API failed: ${error.message}`);
      Alert.alert(
        'API not reachable',
        `Using local demo data for now. Start the Sails API at ${apiConfig.baseUrl} to test the connected backend.`
      );
      setDoctor(initialDoctor);
      setPatients(mockPatients);
      setBillingItems(mockBillingItems);
      setSelectedPatientId(mockPatients[0].id);
      setIsLoggedIn(true);
    }
  };

  const updatePatient = (patientId, updater) => {
    let updatedPatient = null;
    const nextPatients = patients.map((patient) => {
      if (patient.id !== patientId) {
        return patient;
      }

      updatedPatient = typeof updater === 'function' ? updater(patient) : { ...patient, ...updater };
      return updatedPatient;
    });

    setPatients(nextPatients);

    if (updatedPatient) {
      persistApiCall(doctorDashboardApi.updatePatient(patientId, updatedPatient), 'Patient update');
    }
  };

  const updatePatientStatus = (patientId, status, extraPatch = {}) => {
    if (status === 'In Consultation') {
      setSelectedPatientId(patientId);
    }

    const changedPatients = [];

    const nextPatients = patients.map((patient) => {
      if (status === 'In Consultation' && patient.id !== patientId && patient.status === 'In Consultation') {
        const movedPatient = {
          ...patient,
          status: 'Waiting',
          messages: [
            ...patient.messages,
            makeSystemMessage('Consultation status moved back to Waiting.'),
          ],
        };
        changedPatients.push(movedPatient);
        return movedPatient;
      }

      if (patient.id !== patientId) {
        return patient;
      }

      const requestStatus =
        extraPatch.consultationRequestStatus ||
        (status === 'In Consultation' || status === 'Completed'
          ? 'Approved'
          : patient.consultationRequestStatus);

      const nextPatient = {
        ...patient,
        ...extraPatch,
        status,
        consultationRequestStatus: requestStatus,
        consultationHistory:
          status === 'Completed' && patient.status !== 'Completed'
            ? [...patient.consultationHistory, makeConsultationHistoryEntry(patient, doctor)]
            : patient.consultationHistory,
        messages: [
          ...patient.messages,
          makeSystemMessage(`Consultation status updated to ${status}.`),
        ],
      };
      changedPatients.push(nextPatient);
      return nextPatient;
    });

    setPatients(nextPatients);

    changedPatients.forEach((patient) => {
      persistApiCall(doctorDashboardApi.updatePatientStatus(patient.id, patient), 'Patient status update');
    });
  };

  const selectPatient = (patientId, segment = 'info') => {
    setSelectedPatientId(patientId);
    setConsultationSegment(segment);
    setActiveTab('consultation');
  };

  const openRecords = (patientId = selectedPatient.id) => {
    setSelectedPatientId(patientId);
    setConsultationSegment('records');
    setActiveTab('records');
  };

  const openReferrals = (patientId = selectedPatient.id) => {
    setSelectedPatientId(patientId);
    setActiveTab('referrals');
  };

  const completeConsultation = (patientId = selectedPatient.id) => {
    updatePatientStatus(patientId, 'Completed');
    Alert.alert('Consultation completed', 'The patient has been marked completed.');
  };

  const generateInvoice = () => {
    Alert.alert('Invoice generated', 'A draft invoice has been generated for this consultation.');
  };

  const markBillingPaid = (billingItemId) => {
    let updatedBillingItem = null;
    const nextBillingItems = billingItems.map((item) =>
      item.id === billingItemId
        ? (updatedBillingItem = {
            ...item,
            status: 'Paid',
            paidAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          })
        : item
    );

    setBillingItems(nextBillingItems);
    if (updatedBillingItem) {
      persistApiCall(
        doctorDashboardApi.updateBillingItem(billingItemId, updatedBillingItem),
        'Billing update'
      );
    }
    Alert.alert('Marked paid', 'This billing item has been marked paid locally.');
  };

  const runBillingAction = (action, item) => {
    persistApiCall(doctorDashboardApi.runBillingAction(item.id, action), 'Billing action');
  };

  const updateDoctor = (patch) => {
    const updatedDoctor = typeof patch === 'function' ? patch(doctor) : { ...doctor, ...patch };

    setDoctor(updatedDoctor);

    if (updatedDoctor) {
      persistApiCall(doctorDashboardApi.updateDoctorProfile(updatedDoctor), 'Doctor profile update');
    }
  };

  const renderScreen = () => {
    if (!isLoggedIn) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    if (activeTab === 'assigned') {
      return (
        <AssignedPatientsScreen
          doctor={doctor}
          patients={patients}
          selectedPatientId={selectedPatient.id}
          onSelectPatient={selectPatient}
          onUpdateStatus={updatePatientStatus}
        />
      );
    }

    if (activeTab === 'consultation' || activeTab === 'records') {
      return (
        <PatientConsultationScreen
          doctor={doctor}
          patient={selectedPatient}
          initialSegment={activeTab === 'records' ? 'records' : consultationSegment}
          onSegmentChange={setConsultationSegment}
          onUpdatePatient={updatePatient}
          onUpdatePatientStatus={updatePatientStatus}
          onCompleteConsultation={completeConsultation}
        />
      );
    }

    if (activeTab === 'referrals') {
      return (
        <ReferralsScreen
          doctor={doctor}
          patients={patients}
          patient={selectedPatient}
          onSelectPatient={(id) => setSelectedPatientId(id)}
          onUpdatePatient={updatePatient}
          onReferralModalVisibleChange={setIsReferralModalOpen}
        />
      );
    }
    
    if (activeTab === 'billing') {
      return (
        <BillingScreen
          doctor={doctor}
          billingItems={billingItems}
          onMarkPaid={markBillingPaid}
          onBillingAction={runBillingAction}
        />
      );
    }

    if (activeTab === 'profile') {
      return (
        <ProfileScreen
          doctor={doctor}
          onUpdateDoctor={updateDoctor}
          onLogout={() => setIsLoggedIn(false)}
        />
      );
    }

    return (
      <DashboardScreen
        doctor={doctor}
        patients={patients}
        currentPatient={selectedPatient}
        onOpenAssigned={() => setActiveTab('assigned')}
        onOpenConsultation={() => selectPatient(selectedPatient.id, 'info')}
        onOpenRecords={() => openRecords(selectedPatient.id)}
        onOpenReferrals={() => openReferrals(selectedPatient.id)}
        onGenerateInvoice={generateInvoice}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.appShell}>
          <View style={styles.screenArea}>{renderScreen()}</View>
          {isLoggedIn && !isReferralModalOpen ? (
            <BottomTabBar activeTab={activeTab} onTabPress={setActiveTab} />
          ) : null}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  appShell: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  screenArea: {
    flex: 1,
    overflow: 'hidden',
  },
});
