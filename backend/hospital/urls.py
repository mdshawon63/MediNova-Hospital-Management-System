from django.urls import path
from hospital import views

urlpatterns = [
    path("availability/", views.AvailabilityView.as_view()),
    path("doctors/", views.DoctorView.as_view()),
    path("doctors/<int:pk>/", views.DoctorDetailView.as_view()),
    path("patients/", views.PatientView.as_view()),
    path("patients/<int:pk>/", views.PatientDetailView.as_view()),
    path("appointments/", views.AppointmentView.as_view()),
    path("appointments/<int:pk>/", views.AppointmentDetailView.as_view()),
    path("reports/", views.ReportView.as_view()),
    path("reports/<int:pk>/", views.ReportDetailView.as_view()),
    path("payments/", views.PaymentView.as_view()),
    path("payments/<int:pk>/", views.PaymentDetailView.as_view()),
]