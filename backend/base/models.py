"""
PROJECT: SME Management System & E-commerce Storefront
LICENSE: Dual-Licensed (GPL-3.0 for Open Source / Proprietary for Commercial)
NOTICE: Commercial use requires a purchased license.
COPYRIGHT: (c) 2026 [Your Name/Company]
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings


# --- 1. Custom User Model ---
class User(AbstractUser):
    class Roles(models.TextChoices):
        SUPER_ADMIN = 'SUPER_ADMIN', 'Super Admin'
        ADMIN = 'ADMIN', 'Admin'
        POC = 'POC', 'POC (Employee)'
        CUSTOMER = 'CUSTOMER', 'Customer'

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.POC)
    must_reset_password = models.BooleanField(default=False)
    created_by = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True)

    # Global Currency Setting (Managed by Admin)
    currency_symbol = models.CharField(max_length=5, default='$')


# --- 2. User Module Access ---
class UserModuleAccess(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='access_rights')
    module_slug = models.CharField(max_length=50)
    can_create = models.BooleanField(default=False)
    can_view = models.BooleanField(default=True)
    can_edit = models.BooleanField(default=False)
    can_delete = models.BooleanField(default=False)


# --- 3. Auditable Mixin ---
class AuditableModel(models.Model):
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta: abstract = True


# ==========================================
#       CORE BUSINESS MODULES
# ==========================================

# --- INVENTORY ---
class Inventory(AuditableModel):
    name = models.CharField(max_length=200, unique=True)
    sku = models.CharField(max_length=50, blank=True, null=True)
    category = models.CharField(max_length=100, blank=True, null=True)
    stockQty = models.IntegerField(default=0)
    image = models.ImageField(upload_to='products/', blank=True, null=True)

    # --- PRICING LOGIC ---
    costPrice = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    profit = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    sellingPrice = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def save(self, *args, **kwargs):
        # Auto-calculate Selling Price: Cost + Profit
        self.sellingPrice = float(self.costPrice) + float(self.profit)
        super().save(*args, **kwargs)

    def __str__(self): return self.name


# --- CUSTOMER ---
class Customer(AuditableModel):
    user = models.OneToOneField(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='customer_profile')
    name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)

    def __str__(self): return self.name


# --- SUPPLIER ---
class Supplier(AuditableModel):
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)

    def __str__(self): return self.name


# --- SHOPPING CART ---
class Cart(models.Model):
    customer = models.OneToOneField(Customer, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Inventory, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)


# --- ORDER / INVOICE HEADER (NEW) ---
class Order(AuditableModel):
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, default='COMPLETED')

    def __str__(self): return f"Invoice #{self.id}"


# --- SALES ---
class Sales(AuditableModel):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items', null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True)
    inventory_item = models.ForeignKey(Inventory, on_delete=models.SET_NULL, null=True)
    customerName = models.CharField(max_length=200)
    product = models.CharField(max_length=200)
    quantity = models.IntegerField(default=1)
    unitPrice = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    totalAmount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self): return f"Sale: {self.product}"


# --- PURCHASE ---
class Purchase(AuditableModel):
    supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True)
    inventory_item = models.ForeignKey(Inventory, on_delete=models.SET_NULL, null=True)
    supplierName = models.CharField(max_length=200)
    product = models.CharField(max_length=200)
    quantity = models.IntegerField(default=1)
    unitCost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    totalCost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self): return f"Purchase: {self.product}"


# --- LEDGER ---
class Ledger(AuditableModel):
    transaction_date = models.DateTimeField(auto_now_add=True)
    description = models.CharField(max_length=255)
    debit = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    credit = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)

    related_customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True)
    related_supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True, blank=True)
    related_employee = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                                         related_name='employee_ledgers')
    related_order = models.ForeignKey(Order, on_delete=models.SET_NULL, null=True, blank=True)

    entity_type = models.CharField(max_length=50)
    related_entity_name = models.CharField(max_length=200, blank=True)

    def __str__(self): return f"{self.description} | +{self.credit} / -{self.debit}"


# --- EMPLOYEE ---
class Employee(AuditableModel):
    user = models.OneToOneField(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='employee_profile')
    fullName = models.CharField(max_length=200)
    role = models.CharField(max_length=100)
    salary = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self): return self.fullName


# --- Fallback ---
class GenericItem(AuditableModel):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    module_slug = models.CharField(max_length=50, default='generic')