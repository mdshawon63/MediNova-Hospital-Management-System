from django.shortcuts import render
from datetime import datetime, timedelta
from django.db.models import ProtectedError
from django.shortcuts import get_object_or_404
from django.utils.dateparse import parse_date
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Doctor, DoctorSchedule, Patient, Appointment, Report, Payment
from .serializers import (
    DoctorSerializer, PatientSerializer, AppointmentSerializer,
    ReportSerializer, PaymentSerializer,
)

# Create your views here.
class AdminView(APIView):
    permission_classes = [IsAdminUser]
    
    
class DoctorView(AdminView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return super().get_permissions()

    def get(self, request):
        doctors = Doctor.objects.all().order_by("id")
        serializer = DoctorSerializer(doctors, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = DoctorSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DoctorDetailView(AdminView):
    def get(self, request, pk):
        doctor = get_object_or_404(Doctor, pk=pk)
        return Response(DoctorSerializer(doctor).data)

    def put(self, request, pk):
        doctor = get_object_or_404(Doctor, pk=pk)
        serializer = DoctorSerializer(doctor, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        doctor = get_object_or_404(Doctor, pk=pk)
        try:
            doctor.delete()
        except ProtectedError:
            return Response({"error": "Appointment date fixed , don't delete the doctor "}, status=400)
        return Response(status=status.HTTP_204_NO_CONTENT)
    
    
    
class PatientView(AdminView):
    def get(self, request):
        patients = Patient.objects.all().order_by("id")
        serializer = PatientSerializer(patients, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = PatientSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class PatientDetailView(AdminView):
    def get(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk)
        return Response(PatientSerializer(patient).data)

    def put(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk)
        serializer = PatientSerializer(patient, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk)
        try:
            patient.delete()
        except ProtectedError:
            return Response({"error": "Appoiment date fixed "}, status=400)
        return Response(status=204)
    
    
class AppointmentView(AdminView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated()]
        return super().get_permissions()

    def get(self, request):
        appointments = Appointment.objects.all().order_by("-date", "-time")
        serializer = AppointmentSerializer(appointments, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = AppointmentSerializer(data=request.data)
        if serializer.is_valid():
            if request.user.is_staff:
                if "patient" not in serializer.validated_data:
                    return Response(
                        {"patient": ["This field is required for staff bookings."]},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                serializer.save()
            else:
                try:
                    patient = request.user.patient
                except Patient.DoesNotExist:
                    return Response(
                        {"detail": "A patient profile is required to book an appointment."},
                        status=status.HTTP_403_FORBIDDEN,
                    )
                serializer.save(patient=patient)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class AvailabilityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        selected_date = parse_date(request.query_params.get("date", ""))
        if selected_date is None:
            return Response(
                {"date": ["Provide a valid date in YYYY-MM-DD format."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        doctors = Doctor.objects.select_related("user").all().order_by("id")
        availability = {
            doctor.id: {
                "id": doctor.id,
                "name": doctor.user.get_full_name() or doctor.user.username,
                "specialization": doctor.specialization,
                "fee": str(doctor.fee),
                "slots": [],
            }
            for doctor in doctors
        }
        schedules = DoctorSchedule.objects.filter(
            weekday=selected_date.weekday()
        ).select_related("doctor__user")
        booked = {}
        for appointment in Appointment.objects.filter(date=selected_date):
            booked.setdefault(appointment.doctor_id, set()).add(appointment.time)

        for schedule in schedules:
            doctor = schedule.doctor
            doctor_slots = availability[doctor.id]
            slot_start = datetime.combine(selected_date, schedule.start_time)
            end_time = datetime.combine(selected_date, schedule.end_time)
            duration = timedelta(minutes=schedule.slot_duration_minutes)
            while slot_start + duration <= end_time:
                slot_time = slot_start.time()
                if slot_time not in booked.get(doctor.id, set()):
                    doctor_slots["slots"].append(slot_time.strftime("%H:%M"))
                slot_start += duration

        for doctor in availability.values():
            doctor["slots"] = sorted(set(doctor["slots"]))

        return Response(list(availability.values()))


class AppointmentDetailView(AdminView):
    def get(self, request, pk):
        appointment = get_object_or_404(Appointment, pk=pk)
        return Response(AppointmentSerializer(appointment).data)

    def put(self, request, pk):
        appointment = get_object_or_404(Appointment, pk=pk)
        serializer = AppointmentSerializer(appointment, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        appointment = get_object_or_404(Appointment, pk=pk)
        try:
            appointment.delete()
        except ProtectedError:
            return Response({"error": "Report and recept are allowd"}, status=400)
        return Response(status=204)
    
    
class ReportView(AdminView):
    def get(self, request):
        reports = Report.objects.all().order_by("-report_date")
        return Response(ReportSerializer(reports, many=True).data)

    def post(self, request):
        serializer = ReportSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class ReportDetailView(AdminView):
    def get(self, request, pk):
        report = get_object_or_404(Report, pk=pk)
        return Response(ReportSerializer(report).data)

    def put(self, request, pk):
        report = get_object_or_404(Report, pk=pk)
        serializer = ReportSerializer(report, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        report = get_object_or_404(Report, pk=pk)
        report.delete()
        return Response(status=204)
    
    
class PaymentView(AdminView):
    def get(self, request):
        payments = Payment.objects.all().order_by("-paid_at")
        return Response(PaymentSerializer(payments, many=True).data)

    def post(self, request):
        serializer = PaymentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class PaymentDetailView(AdminView):
    def get(self, request, pk):
        payment = get_object_or_404(Payment, pk=pk)
        return Response(PaymentSerializer(payment).data)