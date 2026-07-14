from django.db import models

class Patient(models.Model):
    patient_id = models.IntegerField(primary_key=True)
    patient_name = models.CharField(max_length=255)
    age = models.IntegerField()
    gender = models.CharField(max_length=50)
    phone = models.CharField(max_length=20)
    email = models.EmailField(max_length=255)
    blood_group = models.CharField(max_length=10)
    address = models.TextField()

    def __str__(self):
        return f"{self.patient_id} - {self.patient_name}"


class Doctor(models.Model):
    doctor_id = models.IntegerField(primary_key=True)
    doctor_name = models.CharField(max_length=255)
    specialization = models.CharField(max_length=255)
    department = models.CharField(max_length=255)
    experience = models.IntegerField()
    phone = models.CharField(max_length=20)
    consultation_fee = models.IntegerField()

    def __str__(self):
        return f"{self.doctor_id} - {self.doctor_name}"


class Appointment(models.Model):
    appointment_id = models.IntegerField(primary_key=True)
    patient_name = models.CharField(max_length=255)
    doctor_name = models.CharField(max_length=255)
    appointment_date = models.CharField(max_length=50) # Standardizing date input
    appointment_time = models.CharField(max_length=50) # Standardizing time input
    appointment_status = models.CharField(max_length=50, default='Scheduled') # Scheduled, Completed, Cancelled

    def __str__(self):
        return f"Appt {self.appointment_id}: {self.patient_name} with {self.doctor_name}"


class MedicalRecord(models.Model):
    record_id = models.IntegerField(primary_key=True)
    patient_name = models.CharField(max_length=255)
    doctor_name = models.CharField(max_length=255)
    diagnosis = models.TextField()
    prescription = models.TextField()
    treatment = models.TextField()
    visit_date = models.CharField(max_length=50) # Standardizing date input

    def __str__(self):
        return f"Record {self.record_id}: {self.patient_name}"


class Bill(models.Model):
    bill_id = models.IntegerField(primary_key=True)
    patient_name = models.CharField(max_length=255)
    consultation_fee = models.IntegerField()
    medicine_charge = models.IntegerField()
    laboratory_charge = models.IntegerField()
    total_amount = models.IntegerField()
    payment_method = models.CharField(max_length=50) # Cash, UPI, Credit Card, Debit Card, Insurance
    payment_status = models.CharField(max_length=50, default='Pending') # Paid, Pending

    def __str__(self):
        return f"Bill {self.bill_id}: {self.patient_name} - {self.payment_status}"
