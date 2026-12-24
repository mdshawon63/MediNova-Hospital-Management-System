from rest_framework.permissions import BasePermission, IsAuthenticated


class AdminPermission(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)


class PublicPermission(BasePermission):
    def has_permission(self, request, view):
        return True


class DoctorPermission(BasePermission):
    def has_permission(self, request, view):
        return request.method == "GET" or AdminPermission().has_permission(request, view)


class AppointmentPermission(BasePermission):
    def has_permission(self, request, view):
        if request.method == "POST":
            return IsAuthenticated().has_permission(request, view)
        return AdminPermission().has_permission(request, view)
