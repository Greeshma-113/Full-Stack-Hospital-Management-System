// Hospital Management System - Frontend API Integrations
const API_URL = 'http://127.0.0.1:8000';

document.addEventListener('DOMContentLoaded', () => {
    // Determine current page
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);

    // Initial loads based on the page
    if (page === 'patients.html') {
        loadPatients();
        setupPatientForm();
    } else if (page === 'doctors.html') {
        loadDoctors();
        setupDoctorForm();
    } else if (page === 'appointments.html') {
        loadAppointments();
        populateDropdowns();
        setupAppointmentForm();
    } else if (page === 'records.html') {
        loadRecords();
        populateDropdowns();
        setupRecordForm();
    } else if (page === 'billing.html') {
        loadBills();
        populateDropdowns();
        setupBillingForm();
    } else if (page === 'dashboard.html' || page === '') {
        loadDashboardStats();
    }
});

// ------------- UTILITY: TOAST NOTIFICATIONS -------------
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        // Create container if it doesn't exist
        const newContainer = document.createElement('div');
        newContainer.id = 'toastContainer';
        newContainer.className = 'toast-container';
        document.body.appendChild(newContainer);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.getElementById('toastContainer').appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Remove toast after 3.5s
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ------------- DYNAMIC SELECTS POPULATION -------------
async function populateDropdowns() {
    try {
        const patientsRes = await fetch(`${API_URL}/patients/`);
        const doctorsRes = await fetch(`${API_URL}/doctors/`);
        
        if (patientsRes.ok && doctorsRes.ok) {
            const patients = await patientsRes.json();
            const doctors = await doctorsRes.json();
            
            // Populate Patient dropdowns
            const patientDropdowns = document.querySelectorAll('.patient-dropdown');
            patientDropdowns.forEach(dropdown => {
                const currentVal = dropdown.value;
                dropdown.innerHTML = '<option value="">-- Choose Patient --</option>';
                patients.forEach(p => {
                    const option = document.createElement('option');
                    option.value = p.patient_name;
                    option.textContent = `${p.patient_name} (Age: ${p.age})`;
                    option.dataset.id = p.patient_id;
                    dropdown.appendChild(option);
                });
                if (currentVal) dropdown.value = currentVal;
            });
            
            // Populate Doctor dropdowns
            const doctorDropdowns = document.querySelectorAll('.doctor-dropdown');
            doctorDropdowns.forEach(dropdown => {
                const currentVal = dropdown.value;
                dropdown.innerHTML = '<option value="">-- Choose Doctor --</option>';
                doctors.forEach(d => {
                    const option = document.createElement('option');
                    option.value = d.doctor_name;
                    option.textContent = `${d.doctor_name} (${d.specialization})`;
                    option.dataset.fee = d.consultation_fee;
                    option.dataset.id = d.doctor_id;
                    dropdown.appendChild(option);
                });
                if (currentVal) dropdown.value = currentVal;
            });
        }
    } catch (err) {
        console.error("Error populating dropdowns:", err);
    }
}

// ------------- 1. PATIENT MODULE -------------
let patientsList = [];
async function loadPatients() {
    const listContainer = document.getElementById('patientsList');
    if (!listContainer) return;
    
    try {
        const res = await fetch(`${API_URL}/patients/`);
        if (!res.ok) throw new Error("Failed to fetch patients");
        patientsList = await res.json();
        renderPatients(patientsList);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderPatients(patients) {
    const listContainer = document.getElementById('patientsList');
    listContainer.innerHTML = '';
    
    if (patients.length === 0) {
        listContainer.innerHTML = '<tr><td colspan="9" style="text-align:center;">No patients registered yet.</td></tr>';
        return;
    }
    
    patients.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.patient_id}</strong></td>
            <td>${p.patient_name}</td>
            <td>${p.age}</td>
            <td><span class="badge info">${p.gender}</span></td>
            <td>${p.phone}</td>
            <td>${p.email}</td>
            <td><span class="badge warning">${p.blood_group}</span></td>
            <td>${p.address}</td>
            <td>
                <div class="actions">
                    <button class="btn-icon edit" onclick="openEditPatientModal(${p.patient_id})" title="Edit Patient"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete" onclick="deletePatient(${p.patient_id})" title="Delete Patient"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        `;
        listContainer.appendChild(tr);
    });
}

function filterPatients() {
    const query = document.getElementById('searchPatient').value.toLowerCase();
    const filtered = patientsList.filter(p => 
        p.patient_name.toLowerCase().includes(query) || 
        p.patient_id.toString().includes(query) ||
        p.phone.includes(query)
    );
    renderPatients(filtered);
}

function setupPatientForm() {
    const form = document.getElementById('patientForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        if (data.patient_id) data.patient_id = parseInt(data.patient_id);
        data.age = parseInt(data.age);
        
        try {
            const res = await fetch(`${API_URL}/patients/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showToast("Patient registered successfully!");
                form.reset();
                loadPatients();
            } else {
                const errData = await res.json();
                showToast(JSON.stringify(errData), 'error');
            }
        } catch (err) {
            showToast("Failed to connect to backend", 'error');
        }
    });
}

async function deletePatient(id) {
    if (!confirm("Are you sure you want to delete this patient?")) return;
    try {
        const res = await fetch(`${API_URL}/patients/delete/${id}/`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast("Patient deleted successfully");
            loadPatients();
        } else {
            showToast("Failed to delete patient", 'error');
        }
    } catch (err) {
        showToast("Error deleting patient", 'error');
    }
}

// Edit Patient Modal Logic
function openEditPatientModal(id) {
    const p = patientsList.find(item => item.patient_id === id);
    if (!p) return;
    
    // Create and insert modal
    const modalHTML = `
        <div class="modal-backdrop show" id="editModalBackdrop">
            <div class="modal">
                <div class="card">
                    <div class="card-header">
                        <h2>Edit Patient Details</h2>
                        <button class="btn-icon" onclick="closeEditModal()"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="card-body">
                        <form id="editPatientForm">
                            <input type="hidden" name="patient_id" value="${p.patient_id}">
                            <div class="form-group">
                                <label>Patient Name</label>
                                <input type="text" class="form-control" name="patient_name" value="${p.patient_name}" required>
                            </div>
                            <div class="form-row two-col">
                                <div class="form-group">
                                    <label>Age</label>
                                    <input type="number" class="form-control" name="age" value="${p.age}" required>
                                </div>
                                <div class="form-group">
                                    <label>Gender</label>
                                    <select class="form-control" name="gender" required>
                                        <option value="Male" ${p.gender === 'Male' ? 'selected' : ''}>Male</option>
                                        <option value="Female" ${p.gender === 'Female' ? 'selected' : ''}>Female</option>
                                        <option value="Other" ${p.gender === 'Other' ? 'selected' : ''}>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-row two-col">
                                <div class="form-group">
                                    <label>Phone</label>
                                    <input type="text" class="form-control" name="phone" value="${p.phone}" required>
                                </div>
                                <div class="form-group">
                                    <label>Email</label>
                                    <input type="email" class="form-control" name="email" value="${p.email}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Blood Group</label>
                                <select class="form-control" name="blood_group" required>
                                    <option value="A+" ${p.blood_group === 'A+' ? 'selected' : ''}>A+</option>
                                    <option value="A-" ${p.blood_group === 'A-' ? 'selected' : ''}>A-</option>
                                    <option value="B+" ${p.blood_group === 'B+' ? 'selected' : ''}>B+</option>
                                    <option value="B-" ${p.blood_group === 'B-' ? 'selected' : ''}>B-</option>
                                    <option value="AB+" ${p.blood_group === 'AB+' ? 'selected' : ''}>AB+</option>
                                    <option value="AB-" ${p.blood_group === 'AB-' ? 'selected' : ''}>AB-</option>
                                    <option value="O+" ${p.blood_group === 'O+' ? 'selected' : ''}>O+</option>
                                    <option value="O-" ${p.blood_group === 'O-' ? 'selected' : ''}>O-</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Address</label>
                                <textarea class="form-control" name="address" required>${p.address}</textarea>
                            </div>
                            <div style="display:flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
                                <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const form = document.getElementById('editPatientForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        data.age = parseInt(data.age);
        
        try {
            const res = await fetch(`${API_URL}/patients/update/${p.patient_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showToast("Patient updated successfully!");
                closeEditModal();
                loadPatients();
            } else {
                showToast("Failed to update patient", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    });
}

function closeEditModal() {
    const modal = document.getElementById('editModalBackdrop');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}


// ------------- 2. DOCTOR MODULE -------------
let doctorsList = [];
async function loadDoctors() {
    const listContainer = document.getElementById('doctorsList');
    if (!listContainer) return;
    
    try {
        const res = await fetch(`${API_URL}/doctors/`);
        if (!res.ok) throw new Error("Failed to fetch doctors");
        doctorsList = await res.json();
        renderDoctors(doctorsList);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderDoctors(doctors) {
    const listContainer = document.getElementById('doctorsList');
    listContainer.innerHTML = '';
    
    if (doctors.length === 0) {
        listContainer.innerHTML = '<tr><td colspan="8" style="text-align:center;">No doctors registered yet.</td></tr>';
        return;
    }
    
    doctors.forEach(d => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${d.doctor_id}</strong></td>
            <td>${d.doctor_name}</td>
            <td><span class="badge info">${d.specialization}</span></td>
            <td>${d.department}</td>
            <td>${d.experience} Years</td>
            <td>${d.phone}</td>
            <td><strong>₹${d.consultation_fee}</strong></td>
            <td>
                <div class="actions">
                    <button class="btn-icon edit" onclick="openEditDoctorModal(${d.doctor_id})" title="Edit Doctor"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteDoctor(${d.doctor_id})" title="Delete Doctor"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        `;
        listContainer.appendChild(tr);
    });
}

function filterDoctors() {
    const query = document.getElementById('searchDoctor').value.toLowerCase();
    const filtered = doctorsList.filter(d => 
        d.doctor_name.toLowerCase().includes(query) || 
        d.specialization.toLowerCase().includes(query) || 
        d.department.toLowerCase().includes(query)
    );
    renderDoctors(filtered);
}

function setupDoctorForm() {
    const form = document.getElementById('doctorForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        if (data.doctor_id) data.doctor_id = parseInt(data.doctor_id);
        data.experience = parseInt(data.experience);
        data.consultation_fee = parseInt(data.consultation_fee);
        
        try {
            const res = await fetch(`${API_URL}/doctors/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showToast("Doctor profile registered!");
                form.reset();
                loadDoctors();
            } else {
                const errData = await res.json();
                showToast(JSON.stringify(errData), 'error');
            }
        } catch (err) {
            showToast("Failed to connect to backend", 'error');
        }
    });
}

async function deleteDoctor(id) {
    if (!confirm("Are you sure you want to delete this doctor profile?")) return;
    try {
        const res = await fetch(`${API_URL}/doctors/delete/${id}/`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast("Doctor profile deleted successfully");
            loadDoctors();
        } else {
            showToast("Failed to delete doctor profile", 'error');
        }
    } catch (err) {
        showToast("Error deleting doctor", 'error');
    }
}

function openEditDoctorModal(id) {
    const d = doctorsList.find(item => item.doctor_id === id);
    if (!d) return;
    
    const modalHTML = `
        <div class="modal-backdrop show" id="editModalBackdrop">
            <div class="modal">
                <div class="card">
                    <div class="card-header">
                        <h2>Edit Doctor Details</h2>
                        <button class="btn-icon" onclick="closeEditModal()"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="card-body">
                        <form id="editDoctorForm">
                            <input type="hidden" name="doctor_id" value="${d.doctor_id}">
                            <div class="form-group">
                                <label>Doctor Name</label>
                                <input type="text" class="form-control" name="doctor_name" value="${d.doctor_name}" required>
                            </div>
                            <div class="form-row two-col">
                                <div class="form-group">
                                    <label>Specialization</label>
                                    <input type="text" class="form-control" name="specialization" value="${d.specialization}" required>
                                </div>
                                <div class="form-group">
                                    <label>Department</label>
                                    <input type="text" class="form-control" name="department" value="${d.department}" required>
                                </div>
                            </div>
                            <div class="form-row three-col">
                                <div class="form-group">
                                    <label>Experience (Years)</label>
                                    <input type="number" class="form-control" name="experience" value="${d.experience}" required>
                                </div>
                                <div class="form-group">
                                    <label>Phone</label>
                                    <input type="text" class="form-control" name="phone" value="${d.phone}" required>
                                </div>
                                <div class="form-group">
                                    <label>Consultation Fee (₹)</label>
                                    <input type="number" class="form-control" name="consultation_fee" value="${d.consultation_fee}" required>
                                </div>
                            </div>
                            <div style="display:flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
                                <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const form = document.getElementById('editDoctorForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        data.experience = parseInt(data.experience);
        data.consultation_fee = parseInt(data.consultation_fee);
        
        try {
            const res = await fetch(`${API_URL}/doctors/update/${d.doctor_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showToast("Doctor profile updated successfully!");
                closeEditModal();
                loadDoctors();
            } else {
                showToast("Failed to update doctor profile", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    });
}


// ------------- 3. APPOINTMENT MODULE -------------
let appointmentsList = [];
async function loadAppointments() {
    const listContainer = document.getElementById('appointmentsList');
    if (!listContainer) return;
    
    try {
        const res = await fetch(`${API_URL}/appointments/`);
        if (!res.ok) throw new Error("Failed to fetch appointments");
        appointmentsList = await res.json();
        renderAppointments(appointmentsList);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderAppointments(appointments) {
    const listContainer = document.getElementById('appointmentsList');
    listContainer.innerHTML = '';
    
    if (appointments.length === 0) {
        listContainer.innerHTML = '<tr><td colspan="7" style="text-align:center;">No appointments booked yet.</td></tr>';
        return;
    }
    
    appointments.forEach(a => {
        let statusBadge = 'info';
        if (a.appointment_status === 'Completed') statusBadge = 'success';
        else if (a.appointment_status === 'Cancelled') statusBadge = 'danger';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${a.appointment_id}</strong></td>
            <td>${a.patient_name}</td>
            <td>${a.doctor_name}</td>
            <td>${a.appointment_date}</td>
            <td>${a.appointment_time}</td>
            <td><span class="badge ${statusBadge}">${a.appointment_status}</span></td>
            <td>
                <div class="actions">
                    <button class="btn-icon edit" onclick="openEditAppointmentModal(${a.appointment_id})" title="Update Status/Details"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteAppointment(${a.appointment_id})" title="Delete Appointment"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        `;
        listContainer.appendChild(tr);
    });
}

function filterAppointments() {
    const query = document.getElementById('searchAppointment').value.toLowerCase();
    const filtered = appointmentsList.filter(a => 
        a.patient_name.toLowerCase().includes(query) || 
        a.doctor_name.toLowerCase().includes(query) ||
        a.appointment_status.toLowerCase().includes(query)
    );
    renderAppointments(filtered);
}

function setupAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        if (data.appointment_id) data.appointment_id = parseInt(data.appointment_id);
        
        try {
            const res = await fetch(`${API_URL}/appointments/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showToast("Appointment booked successfully!");
                form.reset();
                loadAppointments();
            } else {
                const errData = await res.json();
                showToast(JSON.stringify(errData), 'error');
            }
        } catch (err) {
            showToast("Failed to book appointment", 'error');
        }
    });
}

async function deleteAppointment(id) {
    if (!confirm("Cancel/Delete this appointment?")) return;
    try {
        const res = await fetch(`${API_URL}/appointments/delete/${id}/`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast("Appointment deleted");
            loadAppointments();
        } else {
            showToast("Failed to delete appointment", 'error');
        }
    } catch (err) {
        showToast("Error", 'error');
    }
}

function openEditAppointmentModal(id) {
    const a = appointmentsList.find(item => item.appointment_id === id);
    if (!a) return;
    
    const modalHTML = `
        <div class="modal-backdrop show" id="editModalBackdrop">
            <div class="modal">
                <div class="card">
                    <div class="card-header">
                        <h2>Update Appointment #${a.appointment_id}</h2>
                        <button class="btn-icon" onclick="closeEditModal()"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="card-body">
                        <form id="editAppointmentForm">
                            <input type="hidden" name="appointment_id" value="${a.appointment_id}">
                            <div class="form-group">
                                <label>Patient Name</label>
                                <select class="form-control patient-dropdown" name="patient_name" required>
                                    <option value="${a.patient_name}" selected>${a.patient_name}</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Doctor Name</label>
                                <select class="form-control doctor-dropdown" name="doctor_name" required>
                                    <option value="${a.doctor_name}" selected>${a.doctor_name}</option>
                                </select>
                            </div>
                            <div class="form-row two-col">
                                <div class="form-group">
                                    <label>Appointment Date</label>
                                    <input type="date" class="form-control" name="appointment_date" value="${a.appointment_date}" required>
                                </div>
                                <div class="form-group">
                                    <label>Appointment Time</label>
                                    <input type="time" class="form-control" name="appointment_time" value="${a.appointment_time}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Appointment Status</label>
                                <select class="form-control" name="appointment_status" required>
                                    <option value="Scheduled" ${a.appointment_status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
                                    <option value="Completed" ${a.appointment_status === 'Completed' ? 'selected' : ''}>Completed</option>
                                    <option value="Cancelled" ${a.appointment_status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </div>
                            <div style="display:flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
                                <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    populateDropdowns(); // Populate the patient/doctor selectors inside the modal
    
    const form = document.getElementById('editAppointmentForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        
        try {
            const res = await fetch(`${API_URL}/appointments/update/${a.appointment_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showToast("Appointment updated successfully!");
                closeEditModal();
                loadAppointments();
            } else {
                showToast("Failed to update appointment", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    });
}


// ------------- 4. MEDICAL RECORD MODULE -------------
let recordsList = [];
async function loadRecords() {
    const listContainer = document.getElementById('recordsList');
    if (!listContainer) return;
    
    try {
        const res = await fetch(`${API_URL}/records/`);
        if (!res.ok) throw new Error("Failed to fetch records");
        recordsList = await res.json();
        renderRecords(recordsList);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderRecords(records) {
    const listContainer = document.getElementById('recordsList');
    listContainer.innerHTML = '';
    
    if (records.length === 0) {
        listContainer.innerHTML = '<tr><td colspan="8" style="text-align:center;">No medical records found.</td></tr>';
        return;
    }
    
    records.forEach(r => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${r.record_id}</strong></td>
            <td>${r.patient_name}</td>
            <td>${r.doctor_name}</td>
            <td>${r.diagnosis}</td>
            <td><code>${r.prescription}</code></td>
            <td>${r.treatment}</td>
            <td>${r.visit_date}</td>
            <td>
                <div class="actions">
                    <button class="btn-icon edit" onclick="openEditRecordModal(${r.record_id})" title="Edit Record"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteRecord(${r.record_id})" title="Delete Record"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        `;
        listContainer.appendChild(tr);
    });
}

function filterRecords() {
    const query = document.getElementById('searchRecord').value.toLowerCase();
    const filtered = recordsList.filter(r => 
        r.patient_name.toLowerCase().includes(query) || 
        r.diagnosis.toLowerCase().includes(query) || 
        r.doctor_name.toLowerCase().includes(query)
    );
    renderRecords(filtered);
}

function setupRecordForm() {
    const form = document.getElementById('recordForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        if (data.record_id) data.record_id = parseInt(data.record_id);
        
        try {
            const res = await fetch(`${API_URL}/records/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showToast("Medical record generated!");
                form.reset();
                loadRecords();
            } else {
                const errData = await res.json();
                showToast(JSON.stringify(errData), 'error');
            }
        } catch (err) {
            showToast("Failed to save medical record", 'error');
        }
    });
}

async function deleteRecord(id) {
    if (!confirm("Are you sure you want to delete this medical record?")) return;
    try {
        const res = await fetch(`${API_URL}/records/delete/${id}/`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast("Medical record deleted successfully");
            loadRecords();
        } else {
            showToast("Failed to delete record", 'error');
        }
    } catch (err) {
        showToast("Error deleting medical record", 'error');
    }
}

function openEditRecordModal(id) {
    const r = recordsList.find(item => item.record_id === id);
    if (!r) return;
    
    const modalHTML = `
        <div class="modal-backdrop show" id="editModalBackdrop">
            <div class="modal">
                <div class="card">
                    <div class="card-header">
                        <h2>Edit Medical Record #${r.record_id}</h2>
                        <button class="btn-icon" onclick="closeEditModal()"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="card-body">
                        <form id="editRecordForm">
                            <input type="hidden" name="record_id" value="${r.record_id}">
                            <div class="form-group">
                                <label>Patient Name</label>
                                <select class="form-control patient-dropdown" name="patient_name" required>
                                    <option value="${r.patient_name}" selected>${r.patient_name}</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Doctor Name</label>
                                <select class="form-control doctor-dropdown" name="doctor_name" required>
                                    <option value="${r.doctor_name}" selected>${r.doctor_name}</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Diagnosis</label>
                                <input type="text" class="form-control" name="diagnosis" value="${r.diagnosis}" required>
                            </div>
                            <div class="form-group">
                                <label>Prescription</label>
                                <textarea class="form-control" name="prescription" required>${r.prescription}</textarea>
                            </div>
                            <div class="form-group">
                                <label>Treatment Details</label>
                                <textarea class="form-control" name="treatment" required>${r.treatment}</textarea>
                            </div>
                            <div class="form-group">
                                <label>Visit Date</label>
                                <input type="date" class="form-control" name="visit_date" value="${r.visit_date}" required>
                            </div>
                            <div style="display:flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
                                <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    populateDropdowns();
    
    const form = document.getElementById('editRecordForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        
        try {
            const res = await fetch(`${API_URL}/records/update/${r.record_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showToast("Medical record updated successfully!");
                closeEditModal();
                loadRecords();
            } else {
                showToast("Failed to update medical record", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    });
}


// ------------- 5. BILLING MODULE -------------
let billsList = [];
async function loadBills() {
    const listContainer = document.getElementById('billsList');
    if (!listContainer) return;
    
    try {
        const res = await fetch(`${API_URL}/bills/`);
        if (!res.ok) throw new Error("Failed to fetch billing data");
        billsList = await res.json();
        renderBills(billsList);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderBills(bills) {
    const listContainer = document.getElementById('billsList');
    listContainer.innerHTML = '';
    
    if (bills.length === 0) {
        listContainer.innerHTML = '<tr><td colspan="9" style="text-align:center;">No bills generated yet.</td></tr>';
        return;
    }
    
    bills.forEach(b => {
        const tr = document.createElement('tr');
        const badgeClass = b.payment_status === 'Paid' ? 'success' : 'warning';
        
        tr.innerHTML = `
            <td><strong>${b.bill_id}</strong></td>
            <td>${b.patient_name}</td>
            <td>₹${b.consultation_fee}</td>
            <td>₹${b.medicine_charge}</td>
            <td>₹${b.laboratory_charge}</td>
            <td><strong>₹${b.total_amount}</strong></td>
            <td><span class="badge info">${b.payment_method}</span></td>
            <td><span class="badge ${badgeClass}">${b.payment_status}</span></td>
            <td>
                <div class="actions">
                    <button class="btn-icon edit" onclick="printInvoice(${b.bill_id})" title="Print Invoice / View"><i class="fas fa-print"></i></button>
                    <button class="btn-icon edit" onclick="openEditBillModal(${b.bill_id})" title="Edit Bill Status"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteBill(${b.bill_id})" title="Delete Bill"><i class="fas fa-trash-alt"></i></button>
                </div>
            </td>
        `;
        listContainer.appendChild(tr);
    });
}

function setupBillingForm() {
    const form = document.getElementById('billForm');
    if (!form) return;
    
    // Auto-fill consultation fee when choosing a doctor
    const doctorSelect = document.getElementById('doctorSelectForBilling');
    if (doctorSelect) {
        doctorSelect.addEventListener('change', (e) => {
            const selectedOption = doctorSelect.options[doctorSelect.selectedIndex];
            const fee = selectedOption.dataset.fee || 0;
            const feeInput = document.getElementById('consultationFeeInput');
            if (feeInput) {
                feeInput.value = fee;
                calculateTotal();
            }
        });
    }

    // Dynamic calculations for total amount
    const calcInputs = ['consultationFeeInput', 'medicineChargeInput', 'labChargeInput'];
    calcInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', calculateTotal);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        if (data.bill_id) data.bill_id = parseInt(data.bill_id);
        data.consultation_fee = parseInt(data.consultation_fee || 0);
        data.medicine_charge = parseInt(data.medicine_charge || 0);
        data.laboratory_charge = parseInt(data.laboratory_charge || 0);
        data.total_amount = data.consultation_fee + data.medicine_charge + data.laboratory_charge;
        
        try {
            const res = await fetch(`${API_URL}/bills/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showToast("Bill generated successfully!");
                form.reset();
                calculateTotal();
                loadBills();
            } else {
                const errData = await res.json();
                showToast(JSON.stringify(errData), 'error');
            }
        } catch (err) {
            showToast("Failed to generate bill", 'error');
        }
    });
}

function calculateTotal() {
    const cf = parseInt(document.getElementById('consultationFeeInput')?.value || 0);
    const mc = parseInt(document.getElementById('medicineChargeInput')?.value || 0);
    const lc = parseInt(document.getElementById('labChargeInput')?.value || 0);
    const totalEl = document.getElementById('totalAmountInput');
    if (totalEl) {
        totalEl.value = cf + mc + lc;
    }
}

async function deleteBill(id) {
    if (!confirm("Are you sure you want to delete this bill?")) return;
    try {
        const res = await fetch(`${API_URL}/bills/delete/${id}/`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast("Bill deleted successfully");
            loadBills();
        } else {
            showToast("Failed to delete bill", 'error');
        }
    } catch (err) {
        showToast("Error deleting bill", 'error');
    }
}

function openEditBillModal(id) {
    const b = billsList.find(item => item.bill_id === id);
    if (!b) return;
    
    const modalHTML = `
        <div class="modal-backdrop show" id="editModalBackdrop">
            <div class="modal">
                <div class="card">
                    <div class="card-header">
                        <h2>Edit Invoice Bill #${b.bill_id}</h2>
                        <button class="btn-icon" onclick="closeEditModal()"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="card-body">
                        <form id="editBillForm">
                            <input type="hidden" name="bill_id" value="${b.bill_id}">
                            <div class="form-group">
                                <label>Patient Name</label>
                                <input type="text" class="form-control" name="patient_name" value="${b.patient_name}" readonly>
                            </div>
                            <div class="form-row three-col">
                                <div class="form-group">
                                    <label>Consultation Fee</label>
                                    <input type="number" class="form-control" name="consultation_fee" id="edit_cf" value="${b.consultation_fee}" required>
                                </div>
                                <div class="form-group">
                                    <label>Medicine Charge</label>
                                    <input type="number" class="form-control" name="medicine_charge" id="edit_mc" value="${b.medicine_charge}" required>
                                </div>
                                <div class="form-group">
                                    <label>Laboratory Charge</label>
                                    <input type="number" class="form-control" name="laboratory_charge" id="edit_lc" value="${b.laboratory_charge}" required>
                                </div>
                            </div>
                            <div class="form-row two-col">
                                <div class="form-group">
                                    <label>Payment Method</label>
                                    <select class="form-control" name="payment_method" required>
                                        <option value="Cash" ${b.payment_method === 'Cash' ? 'selected' : ''}>Cash</option>
                                        <option value="UPI" ${b.payment_method === 'UPI' ? 'selected' : ''}>UPI</option>
                                        <option value="Credit Card" ${b.payment_method === 'Credit Card' ? 'selected' : ''}>Credit Card</option>
                                        <option value="Debit Card" ${b.payment_method === 'Debit Card' ? 'selected' : ''}>Debit Card</option>
                                        <option value="Insurance" ${b.payment_method === 'Insurance' ? 'selected' : ''}>Insurance</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Payment Status</label>
                                    <select class="form-control" name="payment_status" required>
                                        <option value="Paid" ${b.payment_status === 'Paid' ? 'selected' : ''}>Paid</option>
                                        <option value="Pending" ${b.payment_status === 'Pending' ? 'selected' : ''}>Pending</option>
                                    </select>
                                </div>
                            </div>
                            <div style="display:flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
                                <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const form = document.getElementById('editBillForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        data.consultation_fee = parseInt(data.consultation_fee || 0);
        data.medicine_charge = parseInt(data.medicine_charge || 0);
        data.laboratory_charge = parseInt(data.laboratory_charge || 0);
        
        try {
            const res = await fetch(`${API_URL}/bills/update/${b.bill_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showToast("Invoice bill updated successfully!");
                closeEditModal();
                loadBills();
            } else {
                showToast("Failed to update bill", 'error');
            }
        } catch (err) {
            showToast("Network error", 'error');
        }
    });
}

function printInvoice(id) {
    const b = billsList.find(item => item.bill_id === id);
    if (!b) return;
    
    const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const invoiceHTML = `
        <div class="modal-backdrop show" id="printModalBackdrop">
            <div class="modal" style="max-width: 800px;">
                <div class="card">
                    <div class="card-header no-print">
                        <h2>Invoice Receipt</h2>
                        <div style="display:flex; gap: 8px;">
                            <button class="btn btn-primary btn-sm" onclick="window.print()"><i class="fas fa-print"></i> Print</button>
                            <button class="btn btn-secondary btn-sm" onclick="closePrintModal()">Close</button>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="invoice-print">
                            <div class="invoice-header">
                                <div class="invoice-logo">
                                    <i class="fas fa-hospital-alt"></i>
                                    <span>CareLine Hospital</span>
                                </div>
                                <div class="invoice-meta">
                                    <h3>Receipt INVOICE</h3>
                                    <p>Invoice #: INV-${b.bill_id}</p>
                                    <p>Date: ${today}</p>
                                </div>
                            </div>
                            <div class="invoice-details">
                                <div>
                                    <h4 style="margin-bottom:8px; color: var(--text-muted);">Billed To:</h4>
                                    <strong>${b.patient_name}</strong>
                                    <p>Patient ID: #${b.bill_id - 400} (Approx)</p>
                                </div>
                                <div style="text-align: right;">
                                    <h4 style="margin-bottom:8px; color: var(--text-muted);">Payment Info:</h4>
                                    <p>Method: <strong>${b.payment_method}</strong></p>
                                    <p>Status: <span class="badge ${b.payment_status === 'Paid' ? 'success' : 'warning'}">${b.payment_status}</span></p>
                                </div>
                            </div>
                            <table class="invoice-items">
                                <thead>
                                    <tr>
                                        <th>Description</th>
                                        <th style="text-align: right;">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Consultation Fee</td>
                                        <td style="text-align: right;">₹${b.consultation_fee}</td>
                                    </tr>
                                    <tr>
                                        <td>Medicine & Pharmacy Charges</td>
                                        <td style="text-align: right;">₹${b.medicine_charge}</td>
                                    </tr>
                                    <tr>
                                        <td>Laboratory & Diagnostics Tests</td>
                                        <td style="text-align: right;">₹${b.laboratory_charge}</td>
                                    </tr>
                                </tbody>
                            </table>
                            <div class="invoice-total">
                                Total Amount: ₹${b.total_amount}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Check if printing modal already exists, remove it first
    const existing = document.getElementById('printModalBackdrop');
    if (existing) existing.remove();

    document.body.insertAdjacentHTML('beforeend', invoiceHTML);
}

function closePrintModal() {
    const modal = document.getElementById('printModalBackdrop');
    if (modal) modal.remove();
}

function filterBills() {
    const query = document.getElementById('searchBill').value.toLowerCase();
    const filtered = billsList.filter(b => 
        b.patient_name.toLowerCase().includes(query) || 
        b.bill_id.toString().includes(query) || 
        b.payment_status.toLowerCase().includes(query)
    );
    renderBills(filtered);
}


// ------------- 6. DASHBOARD MODULE -------------
async function loadDashboardStats() {
    try {
        const patientsRes = await fetch(`${API_URL}/patients/`);
        const doctorsRes = await fetch(`${API_URL}/doctors/`);
        const apptsRes = await fetch(`${API_URL}/appointments/`);
        const recordsRes = await fetch(`${API_URL}/records/`);
        const billsRes = await fetch(`${API_URL}/bills/`);
        
        if (patientsRes.ok && doctorsRes.ok && apptsRes.ok && recordsRes.ok && billsRes.ok) {
            const patients = await patientsRes.json();
            const doctors = await doctorsRes.json();
            const appts = await apptsRes.json();
            const records = await recordsRes.json();
            const bills = await billsRes.json();
            
            // Set basic values
            document.getElementById('totalPatients').textContent = patients.length;
            document.getElementById('totalDoctors').textContent = doctors.length;
            document.getElementById('totalRecords').textContent = records.length;
            
            // Today's appointments count
            const todayStr = new Date().toISOString().split('T')[0];
            const todaysAppts = appts.filter(a => a.appointment_date === todayStr);
            document.getElementById('todayAppointments').textContent = todaysAppts.length;
            
            // Billing totals calculation
            let totalRevenue = 0;
            let pendingRevenue = 0;
            bills.forEach(b => {
                if (b.payment_status === 'Paid') {
                    totalRevenue += b.total_amount;
                } else {
                    pendingRevenue += b.total_amount;
                }
            });
            document.getElementById('totalRevenue').textContent = `₹${totalRevenue}`;
            document.getElementById('pendingRevenue').textContent = `₹${pendingRevenue}`;
            
            // Populate recent activity feeds if they exist
            const feedContainer = document.getElementById('recentActivityFeed');
            if (feedContainer) {
                feedContainer.innerHTML = '';
                const recentAppts = appts.slice(-5).reverse();
                if (recentAppts.length === 0) {
                    feedContainer.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">No recent activities.</p>';
                } else {
                    recentAppts.forEach(a => {
                        const div = document.createElement('div');
                        div.style.display = 'flex';
                        div.style.alignItems = 'center';
                        div.style.justifyContent = 'space-between';
                        div.style.padding = '12px 0';
                        div.style.borderBottom = '1px solid var(--border-color)';
                        
                        let badgeClass = 'info';
                        if (a.appointment_status === 'Completed') badgeClass = 'success';
                        else if (a.appointment_status === 'Cancelled') badgeClass = 'danger';
                        
                        div.innerHTML = `
                            <div>
                                <strong style="font-size:0.95rem;">${a.patient_name}</strong>
                                <div style="font-size:0.8rem; color:var(--text-muted);">Consulting ${a.doctor_name} on ${a.appointment_date} at ${a.appointment_time}</div>
                            </div>
                            <span class="badge ${badgeClass}">${a.appointment_status}</span>
                        `;
                        feedContainer.appendChild(div);
                    });
                }
            }
        }
    } catch (err) {
        console.error("Error loading dashboard stats:", err);
    }
}
