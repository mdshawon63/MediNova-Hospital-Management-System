from django.contrib import admin
from .models import Doctor, DoctorSchedule, Patient, Appointment, Report, Payment

# Register your models here.
admin.site.register(Doctor)
admin.site.register(Patient)

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "date", "time", "status")
    list_filter = ("status", "date")
    
admin.site.register(Report)

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("receipt_no", "appointment", "amount", "method", "paid_at")
@admin.register(DoctorSchedule)
class DoctorScheduleAdmin(admin.ModelAdmin):
    list_display = ("doctor", "weekday", "start_time", "end_time", "slot_duration_minutes")
    list_filter = ("weekday",)