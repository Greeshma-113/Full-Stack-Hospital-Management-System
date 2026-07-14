from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Max
from .db import Patient, Doctor, Appointment, MedicalRecord, Bill
from .serializers import (
    PatientSerializer, DoctorSerializer, AppointmentSerializer,
    MedicalRecordSerializer, BillSerializer
)

# ----------------- PATIENTS APIS -----------------

@api_view(['POST'])
def add_patient(request):
    data = request.data.copy()
    if 'patient_id' not in data or not data['patient_id']:
        max_id = Patient.objects.aggregate(Max('patient_id'))['patient_id__max']
        data['patient_id'] = (max_id + 1) if max_id is not None else 101
    
    serializer = PatientSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_patients(request):
    patients = Patient.objects.all()
    serializer = PatientSerializer(patients, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_patient(request, id):
    patient = get_object_or_404(Patient, pk=id)
    serializer = PatientSerializer(patient, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_patient(request, id):
    patient = get_object_or_404(Patient, pk=id)
    patient.delete()
    return Response({'message': 'Patient deleted successfully'}, status=status.HTTP_200_OK)


# ----------------- DOCTORS APIS -----------------

@api_view(['POST'])
def add_doctor(request):
    data = request.data.copy()
    if 'doctor_id' not in data or not data['doctor_id']:
        max_id = Doctor.objects.aggregate(Max('doctor_id'))['doctor_id__max']
        data['doctor_id'] = (max_id + 1) if max_id is not None else 201
    
    serializer = DoctorSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_doctors(request):
    doctors = Doctor.objects.all()
    serializer = DoctorSerializer(doctors, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_doctor(request, id):
    doctor = get_object_or_404(Doctor, pk=id)
    serializer = DoctorSerializer(doctor, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_doctor(request, id):
    doctor = get_object_or_404(Doctor, pk=id)
    doctor.delete()
    return Response({'message': 'Doctor deleted successfully'}, status=status.HTTP_200_OK)


# ----------------- APPOINTMENTS APIS -----------------

@api_view(['POST'])
def add_appointment(request):
    data = request.data.copy()
    if 'appointment_id' not in data or not data['appointment_id']:
        max_id = Appointment.objects.aggregate(Max('appointment_id'))['appointment_id__max']
        data['appointment_id'] = (max_id + 1) if max_id is not None else 301
    
    serializer = AppointmentSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_appointments(request):
    appointments = Appointment.objects.all()
    serializer = AppointmentSerializer(appointments, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_appointment(request, id):
    appointment = get_object_or_404(Appointment, pk=id)
    serializer = AppointmentSerializer(appointment, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_appointment(request, id):
    appointment = get_object_or_404(Appointment, pk=id)
    appointment.delete()
    return Response({'message': 'Appointment deleted successfully'}, status=status.HTTP_200_OK)


# ----------------- MEDICAL RECORDS APIS -----------------

@api_view(['POST'])
def add_record(request):
    data = request.data.copy()
    if 'record_id' not in data or not data['record_id']:
        max_id = MedicalRecord.objects.aggregate(Max('record_id'))['record_id__max']
        data['record_id'] = (max_id + 1) if max_id is not None else 401
    
    serializer = MedicalRecordSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_records(request):
    records = MedicalRecord.objects.all()
    serializer = MedicalRecordSerializer(records, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_record(request, id):
    record = get_object_or_404(MedicalRecord, pk=id)
    serializer = MedicalRecordSerializer(record, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_record(request, id):
    record = get_object_or_404(MedicalRecord, pk=id)
    record.delete()
    return Response({'message': 'Medical record deleted successfully'}, status=status.HTTP_200_OK)


# ----------------- BILLING APIS -----------------

@api_view(['POST'])
def add_bill(request):
    data = request.data.copy()
    if 'bill_id' not in data or not data['bill_id']:
        max_id = Bill.objects.aggregate(Max('bill_id'))['bill_id__max']
        data['bill_id'] = (max_id + 1) if max_id is not None else 501
    
    # Auto-calculate total amount
    try:
        cf = int(data.get('consultation_fee', 0))
        mc = int(data.get('medicine_charge', 0))
        lc = int(data.get('laboratory_charge', 0))
        data['total_amount'] = cf + mc + lc
    except (ValueError, TypeError):
        data['total_amount'] = 0

    serializer = BillSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_bills(request):
    bills = Bill.objects.all()
    serializer = BillSerializer(bills, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
def update_bill(request, id):
    bill = get_object_or_404(Bill, pk=id)
    data = request.data.copy()
    
    # Recalculate total amount if fees are modified
    try:
        cf = int(data.get('consultation_fee', bill.consultation_fee))
        mc = int(data.get('medicine_charge', bill.medicine_charge))
        lc = int(data.get('laboratory_charge', bill.laboratory_charge))
        data['total_amount'] = cf + mc + lc
    except (ValueError, TypeError):
        pass

    serializer = BillSerializer(bill, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_bill(request, id):
    bill = get_object_or_404(Bill, pk=id)
    bill.delete()
    return Response({'message': 'Bill deleted successfully'}, status=status.HTTP_200_OK)
