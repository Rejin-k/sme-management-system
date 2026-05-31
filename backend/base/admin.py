from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
# 1. Added UserModuleAccess to imports
from .models import User, Inventory, Sales, Employee, GenericItem, UserModuleAccess

# --- 1. Custom User Admin ---
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Role', {'fields': ('role', 'created_by')}),
    )
    list_display = ('username', 'email', 'role', 'is_staff')
    list_filter = ('role', 'is_staff')

# --- 2. User Module Access (NEW) ---
# This allows you to assign specific permissions (View/Create/Edit) to employees
@admin.register(UserModuleAccess)
class UserModuleAccessAdmin(admin.ModelAdmin):
    list_display = ('user', 'module_slug', 'can_create', 'can_view', 'can_edit', 'can_delete')
    list_filter = ('module_slug', 'user')
    search_fields = ('user__username', 'module_slug')

# --- 3. Inventory ---
@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'stockQty', 'created_by', 'created_at')
    list_filter = ('created_by', 'category')
    search_fields = ('name',)

# --- 4. Sales ---
@admin.register(Sales)
class SalesAdmin(admin.ModelAdmin):
    list_display = ('id', 'customerName', 'totalAmount', 'created_by', 'created_at')
    list_filter = ('created_by',)

# --- 5. Employee ---
@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ('id', 'fullName', 'role', 'created_by')
    list_filter = ('created_by', 'role')

# --- 6. Generic Item ---
admin.site.register(GenericItem)