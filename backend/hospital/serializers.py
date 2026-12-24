from datetime import datetime, timedelta
from django.utils import timezone
from rest_framework import serializers
from .models import Doctor, DoctorSchedule, Patient, Appointment, Report, Payment

class DoctorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="user.get_full_name", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Doctor
        fields = ["id", "user", "username", "name", "specialization", "fee"]
        

class PatientSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Patient
        fields = ["id", "user", "username", "age", "blood_group", "address"]

    
        

class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.user.username", read_only=True)
    patient_name = serializers.CharField(source="patient.user.username", read_only=True)
    patient = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all(), required=False
    )

    class Meta:
        model = Appointment
        fields = ["id", "doctor", "doctor_name", "patient", "patient_name",
                  "date", "time", "status", "meeting_link"]

    def validate_date(self, value):
        if self.instance is None and value < timezone.localdate():
            raise serializers.ValidationError("update new date")
        return value

    def validate(self, attrs):
        if self.instance is not None:
            return attrs

        doctor = attrs.get("doctor")
        appointment_date = attrs.get("date")
        appointment_time = attrs.get("time")
        if not all((doctor, appointment_date, appointment_time)):
            return attrs

        schedules = DoctorSchedule.objects.filter(
            doctor=doctor,
            weekday=appointment_date.weekday(),
        )
        requested_start = datetime.combine(appointment_date, appointment_time)
        valid_slot = False
        for schedule in schedules:
            slot_start = datetime.combine(appointment_date, schedule.start_time)
            offset_seconds = int((requested_start - slot_start).total_seconds())
            duration_seconds = schedule.slot_duration_minutes * 60
            if (
                offset_seconds >= 0
                and offset_seconds % duration_seconds == 0
                and requested_start + timedelta(seconds=duration_seconds)
                <= datetime.combine(appointment_date, schedule.end_time)
            ):
                valid_slot = True
                break
        if not valid_slot:
            raise serializers.ValidationError({
                "time": "This doctor is not available at the selected time."
            })

        if Appointment.objects.filter(
            doctor=doctor,
            date=appointment_date,
            time=appointment_time,
        ).exists():
            raise serializers.ValidationError({
                "time": "This appointment slot is already booked."
            })
        return attrs
    

class ReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(
        source="appointment.patient.user.username", read_only=True)

    class Meta:
        model = Report
        fields = ["id", "appointment", "patient_name",
                  "title", "details", "report_date"]
        
        
class PaymentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(
        source="appointment.patient.user.username", read_only=True)
    doctor_name = serializers.CharField(
        source="appointment.doctor.user.username", read_only=True)
    appointment_date = serializers.DateField(
        source="appointment.date", read_only=True)

    class Meta:
        model = Payment
        fields = ["id", "receipt_no", "appointment", "patient_name",
                  "amount", "method", "paid_at"]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("ammount is low")
        return value
    
    
    