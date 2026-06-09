import Constants from 'expo-constants';
import { NativeModules } from 'react-native';

const LOCAL_API_BASE_URL = 'http://localhost:1337/api';

function getHostFromAddress(address) {
  if (!address) {
    return null;
  }

  const value = String(address);
  const hostMatch = value.match(/^[a-z][a-z\d+\-.]*:\/\/([^:/?#]+)/i);

  if (hostMatch?.[1]) {
    return hostMatch[1];
  }

  return value.split(':')[0] || null;
}

function getDetectedHost() {
  return (
    getHostFromAddress(Constants.expoConfig?.hostUri) ||
    getHostFromAddress(Constants.platform?.hostUri) ||
    getHostFromAddress(Constants.linkingUri) ||
    getHostFromAddress(NativeModules?.SourceCode?.scriptURL)
  );
}

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url || '');
}

function getDetectedApiBaseUrl() {
  const detectedHost = getDetectedHost();

  if (detectedHost && detectedHost !== 'localhost' && detectedHost !== '127.0.0.1') {
    return `http://${detectedHost}:1337/api`;
  }

  return LOCAL_API_BASE_URL;
}

function getApiBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  const detectedUrl = getDetectedApiBaseUrl();

  if (configuredUrl && !isLocalhostUrl(configuredUrl)) {
    return configuredUrl;
  }

  return detectedUrl;
}

const API_BASE_URL = getApiBaseUrl();

if (__DEV__) {
  console.log(`[API] Doctor dashboard base URL: ${API_BASE_URL}`);
}

async function parseResponse(response) {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.error || data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  return parseResponse(response);
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
};

export const doctorDashboardApi = {
  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },
  getBootstrap() {
    return request('/dashboard/bootstrap');
  },
  getSummary() {
    return request('/dashboard/summary');
  },
  updateDoctorProfile(patch) {
    return request('/doctor/profile', {
      method: 'PATCH',
      body: patch,
    });
  },
  listPatients(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/patients${query}`);
  },
  updatePatient(patientId, patch) {
    return request(`/patients/${patientId}`, {
      method: 'PATCH',
      body: patch,
    });
  },
  updatePatientStatus(patientId, patch) {
    return request(`/patients/${patientId}/status`, {
      method: 'PATCH',
      body: patch,
    });
  },
  updateSoap(patientId, patch) {
    return request(`/patients/${patientId}/soap`, {
      method: 'PATCH',
      body: patch,
    });
  },
  createPrescription(patientId, prescription) {
    return request(`/patients/${patientId}/prescriptions`, {
      method: 'POST',
      body: prescription,
    });
  },
  updatePrescription(patientId, prescriptionId, patch) {
    return request(`/patients/${patientId}/prescriptions/${prescriptionId}`, {
      method: 'PATCH',
      body: patch,
    });
  },
  deletePrescription(patientId, prescriptionId) {
    return request(`/patients/${patientId}/prescriptions/${prescriptionId}`, {
      method: 'DELETE',
    });
  },
  createLabRequest(patientId, labRequest) {
    return request(`/patients/${patientId}/lab-requests`, {
      method: 'POST',
      body: labRequest,
    });
  },
  deleteLabRequest(patientId, labRequestId) {
    return request(`/patients/${patientId}/lab-requests/${labRequestId}`, {
      method: 'DELETE',
    });
  },
  updateMedicalCertificate(patientId, certificate) {
    return request(`/patients/${patientId}/medical-certificate`, {
      method: 'PATCH',
      body: certificate,
    });
  },
  createMessage(patientId, message) {
    return request(`/patients/${patientId}/messages`, {
      method: 'POST',
      body: message,
    });
  },
  createReferral(patientId, referral) {
    return request(`/patients/${patientId}/referrals`, {
      method: 'POST',
      body: referral,
    });
  },
  listBilling(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/billing${query}`);
  },
  updateBillingItem(billingId, patch) {
    return request(`/billing/${billingId}`, {
      method: 'PATCH',
      body: patch,
    });
  },
  runBillingAction(billingId, action) {
    return request(`/billing/${billingId}/actions`, {
      method: 'POST',
      body: { action },
    });
  },
};
