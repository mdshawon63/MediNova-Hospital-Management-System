from django.conf import settings
from django.db import models
import uuid

# Create your models here.
class Doctor(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="doctor",
    )
    specialization = models.CharField(max_length=100)
    fee = models.DecimalField(max_digits=8, decimal_places=2)
    
    def __str__(self):
        return f"Dr. {self.user.username}"


class DoctorSchedule(models.Model):
    class Weekday(models.IntegerChoices):
        MONDAY = 0, "Monday"
        TUESDAY = 1, "Tuesday"
        WEDNESDAY = 2, "Wednesday"
        THURSDAY = 3, "Thursday"
        FRIDAY = 4, "Friday"
        SATURDAY = 5, "Saturday"
        SUNDAY = 6, "Sunday"

    doctor = models.ForeignKey(
        Doctor, on_delete=models.CASCADE, related_name="schedules"
    )
    weekday = models.PositiveSmallIntegerField(choices=Weekday.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()
    slot_duration_minutes = models.PositiveSmallIntegerField(default=30)

    class Meta:
        ordering = ["weekday", "start_time"]
        constraints = [
            models.UniqueConstraint(
                fields=["doctor", "weekday", "start_time"],
                name="unique_doctor_schedule_start",
            ),
            models.CheckConstraint(
                condition=models.Q(end_time__gt=models.F("start_time")),
                name="doctor_schedule_end_after_start",
            ),
            models.CheckConstraint(
                condition=models.Q(slot_duration_minutes__gt=0),
                name="doctor_schedule_positive_slot_duration",
            ),
        ]

    def __str__(self):
        return f"Dr. {self.doctor.user.username} - {self.get_weekday_display()}"
    
    
class Patient(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="patient",
    )
    age = models.PositiveIntegerField()
    blood_group = models.CharField(max_length=3, blank=True)
    address = models.TextField(blank=True)
    
    def __str__(self):
        return self.user.username
    
class Appointment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        DONE = "done", "Done"
        CANCELLED = "cancelled", "Cancelled"
    
    doctor = models.ForeignKey(
        Doctor, on_delete=models.PROTECT, related_name="appointments"
    )    
    patient = models.ForeignKey(
        Patient, on_delete=models.PROTECT, related_name="appointments"
    )
    date = models.DateField()
    time = models.TimeField()
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.PENDING
    )
    meeting_link = models.URLField(blank=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["doctor", "date", "time"],
                name="unique_doctor_slot",
            )
        ]
        
    def __str__(self):
        return f"{self.patient} → {self.doctor} ({self.date})"
    
    
class Report(models.Model):
    appointment = models.ForeignKey(
        Appointment, on_delete=models.PROTECT, related_name="reports"
    )
    title = models.CharField(max_length=150)
    details = models.TextField(blank=True)
    report_date = models.DateField()
    
    def __str__(self):
        return f"{self.title} ({self.report_date})"
    
def receipt_number():
    return "MN-" + uuid.uuid4().hex[:8].upper()


class Payment(models.Model):
    class Method(models.TextChoices):
        CASH = "cash", "Cash"
        BKASH = "bkash", "bKash"
        CARD = "card", "Card"
        
    appointment = models.OneToOneField(
        Appointment, on_delete=models.PROTECT, related_name="payment"
    )
    receipt_no = models.CharField(
        max_length=12, unique=True, default=receipt_number, editable=False
    )
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    method = models.CharField(
        max_length=10, choices=Method.choices, default=Method.CASH
    )
    paid_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.receipt_no