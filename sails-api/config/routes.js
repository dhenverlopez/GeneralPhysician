module.exports.routes = {
  'GET /api/health': 'DoctorDashboardController.health',
  'POST /api/auth/login': 'DoctorDashboardController.login',
  'GET /api/dashboard/bootstrap': 'DoctorDashboardController.bootstrap',
  'GET /api/dashboard/summary': 'DoctorDashboardController.summary',

  'GET /api/doctor/profile': 'DoctorDashboardController.getDoctor',
  'PATCH /api/doctor/profile': 'DoctorDashboardController.updateDoctor',

  'GET /api/patients': 'DoctorDashboardController.listPatients',
  'GET /api/patients/:id': 'DoctorDashboardController.getPatient',
  'PATCH /api/patients/:id': 'DoctorDashboardController.updatePatient',
  'PATCH /api/patients/:id/status': 'DoctorDashboardController.updatePatientStatus',
  'PATCH /api/patients/:id/soap': 'DoctorDashboardController.updateSoap',

  'POST /api/patients/:id/prescriptions': 'DoctorDashboardController.addPrescription',
  'PATCH /api/patients/:id/prescriptions/:prescriptionId': 'DoctorDashboardController.updatePrescription',
  'DELETE /api/patients/:id/prescriptions/:prescriptionId': 'DoctorDashboardController.deletePrescription',

  'POST /api/patients/:id/lab-requests': 'DoctorDashboardController.addLabRequest',
  'DELETE /api/patients/:id/lab-requests/:labRequestId': 'DoctorDashboardController.deleteLabRequest',
  'PATCH /api/patients/:id/medical-certificate': 'DoctorDashboardController.updateCertificate',

  'POST /api/patients/:id/messages': 'DoctorDashboardController.addMessage',
  'POST /api/patients/:id/referrals': 'DoctorDashboardController.addReferral',

  'GET /api/billing': 'DoctorDashboardController.listBilling',
  'PATCH /api/billing/:id': 'DoctorDashboardController.updateBilling',
  'POST /api/billing/:id/actions': 'DoctorDashboardController.billingAction',
};
