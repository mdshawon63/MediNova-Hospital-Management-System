from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.
class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'admin' ,'Admin'
        DOCTOR = 'doctor' , 'Doctor'
        PATIENT = 'patient', 'Patient'
        
    role = models.CharField(
        choices=Role.choices, 
        max_length= 10 , 
        default=Role.PATIENT
    )
    phone = models.CharField(max_length=15 , blank=True)
    
    
    def __str__(self):
        return f"{self.username} ({self.role})"