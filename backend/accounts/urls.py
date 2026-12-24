from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import DoctorUsersView, PatientUsersView, RegisterView, MeView

urlpatterns = [
    path("login/", TokenObtainPairView.as_view()),
    path("refresh/", TokenRefreshView.as_view()),
    path("doctor-users/", DoctorUsersView.as_view()),
    path("patient-users/", PatientUsersView.as_view()),
    path("register/", RegisterView.as_view()),
    path("me/", MeView.as_view()),
]