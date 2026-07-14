# Hospital Management System (CareLine HMS)

A modern, fully integrated Hospital Management System built with a **Django REST API** backend and a premium, responsive **HTML5/CSS3/JavaScript (Fetch API)** frontend.

## Project Structure

```
HospitalManagementSystem/
│
├── Backend/
│     ├── db.py            # Database Models
│     ├── models.py        # Migrations model registrations
│     ├── serializers.py   # DRF Model Serializers
│     ├── views.py         # 20 Function-Based REST Views
│     ├── urls.py          # API Endpoint Mappings
│     ├── settings.py      # Django settings (CORS & SQLite)
│     ├── wsgi.py          # Application WSGI configuration
│     └── asgi.py          # Application ASGI configuration
│
├── Frontend/
│     ├── index.html       # Portal Landing Page
│     ├── dashboard.html   # Admin Dashboard Overview
│     ├── patients.html    # Patient Registrations & Records
│     ├── doctors.html     # Doctors Profile Registry
│     ├── appointments.html# Appointments Scheduling Logs
│     ├── records.html     # Diagnoses, Prescriptions & Medical Files
│     ├── billing.html     # Billing Calculator, Receipt Invoicing & Logs
│     ├── style.css        # Premium CSS Design System
│     └── script.js        # ES6 JavaScript & Fetch API integrations
│
├── db.sqlite3             # Database file (Seeded with test data)
├── manage.py              # Django server & migration manager
└── README.md              # Technical Documentation
```

---

## Technical Features

1. **Aesthetic Command Center**: Premium Slate dark theme and Sky Blue dashboard interfaces.
2. **Auto-computed Billing**: Consultation fees, pharmacy costs, and diagnostic laboratory costs dynamically update a running invoice sum in the frontend, which is validated and logged in the SQLite backend database.
3. **Seeded Dropdowns**: Patients and Doctors select lists are linked dynamically across Appointments, Medical Records, and Billing forms.
4. **Auto-generating IDs**: If identifiers (e.g. `patient_id` or `doctor_id`) are omitted from input forms, the backend auto-generates them starting from:
   - Patients: `101`
   - Doctors: `201`
   - Appointments: `301`
   - Medical Records: `401`
   - Bills: `501`
5. **Robust CORS Controls**: Completely enabled inside `Backend/settings.py` so that local web pages fetch backend APIs seamlessly.

---

## Database Schemas

### 1. Patient
| Field | Type | Description |
|---|---|---|
| `patient_id` | Number (PK) | Patient Unique ID |
| `patient_name` | String | Full name |
| `age` | Number | Age |
| `gender` | String | Gender (Male/Female/Other) |
| `phone` | String | Contact number |
| `email` | String | Email ID |
| `blood_group` | String | Blood type |
| `address` | String | Residential details |

### 2. Doctor
| Field | Type | Description |
|---|---|---|
| `doctor_id` | Number (PK) | Doctor Unique ID |
| `doctor_name` | String | Doctor Name |
| `specialization` | String | Speciality area |
| `department` | String | Medical Department |
| `experience` | Number | Years of experience |
| `phone` | String | Contact number |
| `consultation_fee` | Number | Consultation cost |

### 3. Appointment
| Field | Type | Description |
|---|---|---|
| `appointment_id` | Number (PK) | Appointment ID |
| `patient_name` | String | Linkage to patient name |
| `doctor_name` | String | Linkage to doctor name |
| `appointment_date` | Date | Scheduled date |
| `appointment_time` | Time | Scheduled time |
| `appointment_status`| String | Scheduled, Completed, Cancelled |

### 4. Medical Record
| Field | Type | Description |
|---|---|---|
| `record_id` | Number (PK) | Medical record identifier |
| `patient_name` | String | Linkage to patient name |
| `doctor_name` | String | Linkage to doctor name |
| `diagnosis` | String | Diagnosis summary |
| `prescription` | String | Medicinal directions |
| `treatment` | String | Treatment protocol |
| `visit_date` | Date | Medical visit date |

### 5. Bill
| Field | Type | Description |
|---|---|---|
| `bill_id` | Number (PK) | Bill transaction ID |
| `patient_name` | String | Patient Name |
| `consultation_fee` | Number | Consulting doctor fee |
| `medicine_charge` | Number | Pharmacy charges |
| `laboratory_charge` | Number | Diagnostics charges |
| `total_amount` | Number | Computed automatically (`fee + med + lab`) |
| `payment_method` | String | Cash, UPI, Credit Card, Debit Card, Insurance |
| `payment_status` | String | Paid, Pending |

---

## API Endpoints List (20 CRUD APIs)

### Patients Module
* **POST** `/patients/add/` - Register patient profile
* **GET** `/patients/` - Fetch all patient profiles
* **PUT** `/patients/update/<id>/` - Update patient details (Partial allowed)
* **DELETE** `/patients/delete/<id>/` - Delete patient record

### Doctors Module
* **POST** `/doctors/add/` - Register doctor profile
* **GET** `/doctors/` - Fetch all doctor registry listings
* **PUT** `/doctors/update/<id>/` - Update doctor profile
* **DELETE** `/doctors/delete/<id>/` - Delete doctor profile

### Appointments Module
* **POST** `/appointments/add/` - Book appointment slot
* **GET** `/appointments/` - Fetch scheduled logs
* **PUT** `/appointments/update/<id>/` - Reschedule or update status (Scheduled, Completed, Cancelled)
* **DELETE** `/appointments/delete/<id>/` - Remove appointment log

### Medical Records Module
* **POST** `/records/add/` - Create diagnosis and medical report
* **GET** `/records/` - Fetch medical logs
* **PUT** `/records/update/<id>/` - Modify medical entry details
* **DELETE** `/records/delete/<id>/` - Delete medical report

### Billing & Payments Module
* **POST** `/bills/add/` - Generate invoice statement
* **GET** `/bills/` - Get transaction records
* **PUT** `/bills/update/<id>/` - Modify billing details and status (Paid, Pending)
* **DELETE** `/bills/delete/<id>/` - Delete invoice

---

## Instructions: How to Run Locally

### 1. Requirements
Ensure you have **Python 3.10+** installed along with **Django** and **Django REST Framework**:
```bash
pip install django djangorestframework django-cors-headers
```

### 2. Setup and Run Django Backend
From the project root workspace directory, run:
```bash
# Apply SQLite database migrations
python manage.py makemigrations Backend
python manage.py migrate

# Run the Django development API server
python manage.py runserver
```
The backend server runs on `http://127.0.0.1:8000/`.

### 3. Open Frontend Portal
Open any file inside the `Frontend` folder directly in your browser:
* Double click on `Frontend/index.html` to start navigating the system.
* Alternatively, run a lightweight HTTP server inside the `Frontend` folder (e.g. `npx serve` or python's `python -m http.server`) if you prefer local ports.

---

## Testing Verification Logs (Automated Host Run)

```
=== Testing Hospital Management System APIs ===

[GET /patients/]
Status: 200
PASS: GET Patients returns seeded patient.

[GET /doctors/]
Status: 200
PASS: GET Doctors returns seeded doctor.

[GET /appointments/]
Status: 200
PASS: GET Appointments returns seeded appointment.

[GET /records/]
Status: 200
PASS: GET Records returns seeded record.

[GET /bills/]
Status: 200
PASS: GET Bills returns seeded bill.

[POST /patients/add/] - Adding new patient (Auto ID)
Status: 201
Data: {
  "patient_id": 102,
  "patient_name": "Seeded Test Patient",
  ...
}
PASS: Auto-increment generated ID 102.

[PUT /patients/update/102/]
Status: 200
PASS: Patient updated successfully.

[DELETE /patients/delete/102/]
Status: 200
PASS: Patient deleted successfully.

=== Testing Complete ===
```
