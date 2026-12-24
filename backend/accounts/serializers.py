from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from hospital.models import Patient
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    age = serializers.IntegerField(write_only=True, min_value=0)

    class Meta:
        model = User
        fields = ["id", "username", "password", "phone", "age"]

    def validate_password(self, value):
        validate_password(value)
        return value

    @transaction.atomic
    def create(self, validated_data):
        age = validated_data.pop("age")
        user = User.objects.create_user(role="patient", **validated_data)
        Patient.objects.create(user=user, age=age)
        return user