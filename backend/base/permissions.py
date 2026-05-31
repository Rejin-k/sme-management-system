from rest_framework.permissions import BasePermission
from .models import UserModuleAccess

class RBACPermission(BasePermission):
    """
    1. SUPER_ADMIN and ADMIN get 'God Mode' (Full Access).
    2. Others are checked against UserModuleAccess table.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # --- GOD MODE: Admins can View/Create/Delete ANYTHING ---
        if request.user.role in ['SUPER_ADMIN', 'ADMIN']:
            return True
        # --------------------------------------------------------

        # Standard Check for Employees (POC)
        module_slug = view.kwargs.get('module_name')
        if not module_slug:
             return False

        try:
            access_record = UserModuleAccess.objects.get(
                user=request.user,
                module_slug=module_slug.lower()
            )
        except UserModuleAccess.DoesNotExist:
            return False

        if request.method == 'GET':
            return access_record.can_view
        if request.method == 'POST':
            return access_record.can_create
        if request.method in ['PUT', 'PATCH']:
            return access_record.can_edit
        if request.method == 'DELETE':
            return access_record.can_delete

        return False