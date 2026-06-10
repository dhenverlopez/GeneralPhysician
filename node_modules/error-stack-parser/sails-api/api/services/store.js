const doctor = {
  id: 'doctor-1',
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

const patients = [
  {
    id: '1',
    queueNumber: 'T-001',
    name: 'Maria Santos',
    initials: 'MS',
    age: 34,
    gender: 'Female',
    bloodType: 'O+',
    contact: '+63 912 345 6789',
    specialty: 'General Medicine',
    consultationType: 'Video Consultation',
    status: 'In Consultation',
    consultationRequestStatus: 'Approved',
    requestDecisionNote: 'Approved for active doctor consultation.',
    triagedTime: '08:35 PM',
    complaint: 'Persistent headache for 3 days',
    allergies: ['Penicillin', 'Peanuts'],
    medicalHistory: ['Hypertension (2020)', 'Appendectomy (2018)'],
    vitalSigns: {
      bloodPressure: '120/80 mmHg',
      heartRate: '78 bpm',
      temperature: '36.8 C',
      oxygenSaturation: '98%',
    },
    nurseNotes: 'Patient reports persistent headache for 3 days. No vomiting. No reported trauma.',
    recordsShared: false,
    soapNotes: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    referrals: [],
    consultationHistory: [
      {
        id: 'hist-1',
        date: '2026-04-12',
        doctor: 'Dr. Elena Cruz',
        department: 'General Medicine',
        diagnosis: 'Tension headache',
        summary: 'Advised hydration, rest, and follow-up if headache worsened.',
      },
      {
        id: 'hist-2',
        date: '2025-11-02',
        doctor: 'Dr. Ramon Lee',
        department: 'Internal Medicine',
        diagnosis: 'Controlled hypertension',
        summary: 'Reviewed maintenance medication and home BP monitoring.',
      },
    ],
    prescriptions: [],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      {
        id: 'm1',
        type: 'system',
        text: 'Started consultation with Maria Santos',
        time: '08:50 PM',
      },
    ],
  },
  {
    id: '2',
    queueNumber: 'CB-002',
    name: 'Lisa Garcia',
    initials: 'LG',
    age: 29,
    gender: 'Female',
    bloodType: 'A+',
    contact: '+63 916 889 2210',
    specialty: 'General Medicine',
    consultationType: 'Chat Consultation',
    status: 'Waiting',
    consultationRequestStatus: 'Pending',
    requestDecisionNote: 'Awaiting doctor approval.',
    triagedTime: '08:36 PM',
    complaint: 'Skin rash inquiry',
    allergies: ['Shellfish'],
    medicalHistory: ['Seasonal allergies (2022)'],
    vitalSigns: {
      bloodPressure: '118/76 mmHg',
      heartRate: '82 bpm',
      temperature: '37.0 C',
      oxygenSaturation: '99%',
    },
    nurseNotes: 'Patient reports red itchy rash on forearm after new soap use. No fever.',
    recordsShared: true,
    soapNotes: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    referrals: [],
    consultationHistory: [
      {
        id: 'hist-3',
        date: '2026-02-18',
        doctor: 'Dr. Adrian Reyes',
        department: 'General Medicine',
        diagnosis: 'Muscle strain',
        summary: 'Assessed initial symptoms and recommended cold compress with limited activity for 48 hours.',
      },
    ],
    prescriptions: [
      {
        id: 'rx-1',
        medicationName: 'Cetirizine',
        dosage: '10 mg',
        frequency: 'Once daily',
        duration: '5 days',
        instructions: 'Take at night if drowsiness occurs.',
      },
    ],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      {
        id: 'm2',
        type: 'system',
        text: 'Lisa Garcia is waiting for doctor review',
        time: '08:36 PM',
      },
    ],
  },
  {
    id: '3',
    queueNumber: 'CB-003',
    name: 'Emma Rodriguez',
    initials: 'ER',
    age: 46,
    gender: 'Female',
    bloodType: 'B+',
    contact: '+63 915 773 4421',
    specialty: 'General Medicine',
    consultationType: 'Video Consultation',
    status: 'Waiting',
    consultationRequestStatus: 'Pending',
    requestDecisionNote: 'Awaiting doctor approval.',
    triagedTime: '08:36 PM',
    complaint: 'Medication inquiry',
    allergies: ['Aspirin'],
    medicalHistory: ['Type 2 Diabetes (2019)', 'Hyperlipidemia (2021)'],
    vitalSigns: {
      bloodPressure: '132/84 mmHg',
      heartRate: '86 bpm',
      temperature: '36.7 C',
      oxygenSaturation: '97%',
    },
    nurseNotes: 'Patient asks about medication timing and reports mild palpitations last night.',
    recordsShared: true,
    soapNotes: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    referrals: [],
    consultationHistory: [
      {
        id: 'hist-4',
        date: '2026-01-27',
        doctor: 'Dr. Celia Tan',
        department: 'General Medicine',
        diagnosis: 'Medication review',
        summary: 'Reviewed medication timing and advised follow-up lipid panel before specialist escalation.',
      },
    ],
    prescriptions: [],
    labRequests: [
      {
        id: 'lab-1',
        testName: 'Lipid Profile',
        reason: 'Monitor cardiovascular risk',
        priority: 'Routine',
        notes: 'Fasting sample preferred.',
      },
    ],
    medicalCertificates: [],
    messages: [
      {
        id: 'm3',
        type: 'system',
        text: 'Emma Rodriguez was assigned to General Medicine',
        time: '08:36 PM',
      },
    ],
  },
];

const billingItems = [
  {
    id: 'bill-1',
    ticketId: 'T-001',
    patientName: 'Maria Santos',
    consultationType: 'Video Consultation',
    status: 'Overdue',
    outstandingBalance: 850,
    billableServices: ['Medical Certificate', 'Lab Request'],
    invoiceDate: '2026-04-15',
    lastReminderSent: '2026-04-17',
  },
  {
    id: 'bill-2',
    ticketId: 'T-002',
    patientName: 'Juan Dela Cruz',
    consultationType: 'General Consultation',
    status: 'Pending',
    outstandingBalance: 300,
    billableServices: ['Consultation Fee'],
    invoiceDate: '2026-04-16',
    lastReminderSent: '2026-04-17',
  },
  {
    id: 'bill-3',
    ticketId: 'T-003',
    patientName: 'Anna Reyes',
    consultationType: 'Specialist Consultation',
    status: 'HMO Pending',
    outstandingBalance: 1200,
    billableServices: ['Treatment Plan', 'Follow-up'],
    invoiceDate: '2026-04-17',
    lastReminderSent: '2026-04-18',
  },
  {
    id: 'bill-4',
    ticketId: 'T-004',
    patientName: 'Roberto Lim',
    consultationType: 'Video Consultation',
    status: 'Pending',
    outstandingBalance: 1100,
    billableServices: ['Lab Request', 'Prescription Review'],
    invoiceDate: '2026-04-18',
    lastReminderSent: '2026-04-19',
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function findPatient(id) {
  return patients.find((patient) => patient.id === id);
}

function requirePatient(id) {
  const patient = findPatient(id);

  if (!patient) {
    const error = new Error('Patient not found');
    error.statusCode = 404;
    throw error;
  }

  return patient;
}

function listPatients(status) {
  const records = status && status !== 'ALL'
    ? patients.filter((patient) => patient.status === status)
    : patients;

  return clone(records);
}

function getSummary() {
  const waiting = patients.filter((patient) => patient.status === 'Waiting').length;
  const inConsultation = patients.filter((patient) => patient.status === 'In Consultation').length;
  const completed = patients.filter((patient) => patient.status === 'Completed').length;
  const pendingBilling = billingItems.filter((item) => item.status !== 'Paid').length;

  return {
    assignedPatients: patients.length,
    waiting,
    inConsultation,
    completed,
    pendingBilling,
  };
}

module.exports = {
  clone,
  makeId,
  getBootstrap() {
    return clone({ doctor, patients, billingItems });
  },
  getSummary,
  getDoctor() {
    return clone(doctor);
  },
  updateDoctor(patch) {
    Object.assign(doctor, patch);
    return clone(doctor);
  },
  listPatients,
  getPatient(id) {
    return clone(requirePatient(id));
  },
  updatePatient(id, patch) {
    const patient = requirePatient(id);
    Object.assign(patient, patch);
    return clone(patient);
  },
  updatePatientStatus(id, patch) {
    const patient = requirePatient(id);
    Object.assign(patient, patch);
    return clone(patient);
  },
  updateSoap(id, patch) {
    const patient = requirePatient(id);
    patient.soapNotes = { ...patient.soapNotes, ...patch };
    return clone(patient);
  },
  addPrescription(id, prescription) {
    const patient = requirePatient(id);
    const nextPrescription = { id: prescription.id || makeId('rx'), ...prescription };
    patient.prescriptions.push(nextPrescription);
    return clone(nextPrescription);
  },
  updatePrescription(patientId, prescriptionId, patch) {
    const patient = requirePatient(patientId);
    const index = patient.prescriptions.findIndex((item) => item.id === prescriptionId);

    if (index < 0) {
      const error = new Error('Prescription not found');
      error.statusCode = 404;
      throw error;
    }

    patient.prescriptions[index] = { ...patient.prescriptions[index], ...patch };
    return clone(patient.prescriptions[index]);
  },
  deletePrescription(patientId, prescriptionId) {
    const patient = requirePatient(patientId);
    patient.prescriptions = patient.prescriptions.filter((item) => item.id !== prescriptionId);
    return { deleted: true, prescriptionId };
  },
  addLabRequest(id, labRequest) {
    const patient = requirePatient(id);
    const nextLabRequest = { id: labRequest.id || makeId('lab'), ...labRequest };
    patient.labRequests.push(nextLabRequest);
    return clone(nextLabRequest);
  },
  deleteLabRequest(patientId, labRequestId) {
    const patient = requirePatient(patientId);
    patient.labRequests = patient.labRequests.filter((item) => item.id !== labRequestId);
    return { deleted: true, labRequestId };
  },
  updateCertificate(id, patch) {
    const patient = requirePatient(id);
    const existingCertificate =
      patient.medicalCertificates[0] || {
        id: makeId('cert'),
        patientName: patient.name,
        diagnosis: '',
        restDays: '',
        notes: '',
      };
    const nextCertificate = { ...existingCertificate, ...patch };
    patient.medicalCertificates = [nextCertificate];
    return clone(nextCertificate);
  },
  addMessage(id, message) {
    const patient = requirePatient(id);
    const nextMessage = { id: message.id || makeId('msg'), ...message };
    patient.messages.push(nextMessage);
    return clone(nextMessage);
  },
  addReferral(id, referral) {
    const patient = requirePatient(id);
    const nextReferral = {
      id: referral.id || makeId('ref'),
      status: 'Pending',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...referral,
    };
    patient.referrals.push(nextReferral);
    return clone(nextReferral);
  },
  listBilling(status) {
    const records = status && status !== 'All Status'
      ? billingItems.filter((item) => item.status === status)
      : billingItems;

    return clone(records);
  },
  updateBilling(id, patch) {
    const item = billingItems.find((billingItem) => billingItem.id === id);

    if (!item) {
      const error = new Error('Billing item not found');
      error.statusCode = 404;
      throw error;
    }

    Object.assign(item, patch);
    return clone(item);
  },
};
