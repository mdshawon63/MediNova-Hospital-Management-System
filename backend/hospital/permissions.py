from rest_framework.permissions import BasePermission, IsAdminUser, IsAuthenticated


class IsAdminUserOrGet(BasePermission):
    def has_permission(self, request, view):
        return request.method == "GET" or IsAdminUser().has_permission(request, view)


class IsAuthenticatedForPostOtherwiseAdmin(BasePermission):
    def has_permission(self, request, view):
        if request.method == "POST":
            return IsAuthenticated().has_permission(request, view)
        return IsAdminUser().has_permission(request, view)
