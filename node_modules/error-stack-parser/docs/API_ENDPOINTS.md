# OKIEDOC+ Doctor Dashboard API

Base URL for Postman:

```text
http://localhost:1337/api
```

Run the Sails backend first:

```bash
cd sails-api
npm install
npm start
```

For Expo on a physical phone, set your LAN API URL before starting Expo:

```bash
set EXPO_PUBLIC_API_BASE_URL=http://YOUR_COMPUTER_IP:1337/api
npx expo start
```

## Postman Links

| Feature | Method | URL |
| --- | --- | --- |
| Health check | GET | `http://localhost:1337/api/health` |
| Login | POST | `http://localhost:1337/api/auth/login` |
| App bootstrap | GET | `http://localhost:1337/api/dashboard/bootstrap` |
| Dashboard summary | GET | `http://localhost:1337/api/dashboard/summary` |
| Get doctor profile | GET | `http://localhost:1337/api/doctor/profile` |
| Update doctor profile | PATCH | `http://localhost:1337/api/doctor/profile` |
| List assigned patients | GET | `http://localhost:1337/api/patients` |
| Filter queue by status | GET | `http://localhost:1337/api/patients?status=Waiting` |
| Get patient details | GET | `http://localhost:1337/api/patients/1` |
| Update full patient record | PATCH | `http://localhost:1337/api/patients/1` |
| Update queue status | PATCH | `http://localhost:1337/api/patients/1/status` |
| Update SOAP notes | PATCH | `http://localhost:1337/api/patients/1/soap` |
| Add prescription | POST | `http://localhost:1337/api/patients/1/prescriptions` |
| Update prescription | PATCH | `http://localhost:1337/api/patients/1/prescriptions/rx-1` |
| Delete prescription | DELETE | `http://localhost:1337/api/patients/1/prescriptions/rx-1` |
| Add lab request | POST | `http://localhost:1337/api/patients/1/lab-requests` |
| Delete lab request | DELETE | `http://localhost:1337/api/patients/1/lab-requests/lab-1` |
| Update medical certificate | PATCH | `http://localhost:1337/api/patients/1/medical-certificate` |
| Send chat message | POST | `http://localhost:1337/api/patients/1/messages` |
| Create referral | POST | `http://localhost:1337/api/patients/1/referrals` |
| List billing items | GET | `http://localhost:1337/api/billing` |
| Filter billing status | GET | `http://localhost:1337/api/billing?status=Pending` |
| Update billing item | PATCH | `http://localhost:1337/api/billing/bill-1` |
| Run billing action | POST | `http://localhost:1337/api/billing/bill-1/actions` |

## Sample Request Bodies

### Login

```json
{
  "identifier": "gp.reyes@hqclinic.ph",
  "password": "doctor123"
}
```

### Update Queue Status

```json
{
  "status": "In Consultation",
  "consultationRequestStatus": "Approved",
  "requestDecisionNote": "Approved by the doctor for active consultation."
}
```

### SOAP Notes

```json
{
  "subjective": "Persistent headache for 3 days",
  "objective": "Vitals stable, no fever",
  "assessment": "Tension headache",
  "plan": "Hydration, rest, follow-up if persistent"
}
```

### Prescription

```json
{
  "medicationName": "Amoxicillin",
  "dosage": "500mg",
  "frequency": "Twice daily",
  "duration": "7 days",
  "instructions": "Take with food"
}
```

### Lab Request

```json
{
  "testName": "HbA1c",
  "reason": "Monitor glucose control",
  "priority": "Routine",
  "notes": "Fasting not required"
}
```

### Medical Certificate

```json
{
  "diagnosis": "Tension headache",
  "restDays": "2",
  "notes": "Patient is advised to rest and hydrate."
}
```

### Referral

```json
{
  "type": "specialist",
  "department": "Neurology",
  "urgency": "Urgent",
  "reason": "Persistent headache despite initial management",
  "notes": "Needs specialist assessment."
}
```

### Doctor Profile

```json
{
  "name": "Dr. Adrian Reyes",
  "firstName": "Adrian",
  "lastName": "Reyes",
  "initials": "AR",
  "specialty": "General Physician",
  "clinicFacility": "MediCare Queue Clinic",
  "hospital": "MediCare Queue Clinic",
  "email": "adrian.reyes@okiedoc.com",
  "mobileNumber": "+63 917 222 3344",
  "contact": "+63 917 222 3344",
  "licenseNumber": "MD-2021-12345",
  "status": "Available",
  "accountStatus": "Active",
  "directBookingsEnabled": true,
  "availability": [
    { "id": "weekday", "day": "Monday - Friday", "hours": "8:00 AM - 5:00 PM", "active": true },
    { "id": "saturday", "day": "Saturday", "hours": "9:00 AM - 1:00 PM", "active": true },
    { "id": "sunday", "day": "Sunday", "hours": "Closed", "active": false }
  ]
}
```

### Billing Update

```json
{
  "status": "Paid",
  "paidAt": "10:28 PM"
}
```

### Billing Action

```json
{
  "action": "Resend Link"
}
```
