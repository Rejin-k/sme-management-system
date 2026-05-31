from rest_framework import serializers
from .models import Inventory, UserModuleAccess, Cart, CartItem, Customer, Sales, Purchase, Supplier, Ledger, Employee, Order, User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

# --- MODULE SERIALIZERS ---
class InventorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Inventory
        fields = '__all__'

class SalesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sales
        fields = '__all__'

class OrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    class Meta:
        model = Order
        fields = ['id', 'created_at', 'total_amount', 'status', 'items']
    def get_items(self, obj):
        sales = obj.items.all()
        return SalesSerializer(sales, many=True).data

class PurchaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Purchase
        fields = '__all__'

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'

class LedgerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ledger
        fields = '__all__'

class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = '__all__'

# --- CART & AUTH SERIALIZERS ---
class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    price = serializers.ReadOnlyField(source='product.sellingPrice')
    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_name', 'quantity', 'price']

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    class Meta:
        model = Cart
        fields = ['id', 'items']

class UserTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email'] = user.email
        token['first_name'] = user.first_name
        token['last_name'] = user.last_name
        token['role'] = user.role
        token['must_reset_password'] = user.must_reset_password

        # --- FETCH GLOBAL CURRENCY ---
        if user.role in ['ADMIN', 'SUPER_ADMIN']:
            token['currency'] = user.currency_symbol
        else:
            admin = User.objects.filter(role__in=['ADMIN', 'SUPER_ADMIN']).first()
            token['currency'] = admin.currency_symbol if admin else '$'

        permissions = {}
        if user.role in ['ADMIN', 'SUPER_ADMIN']:
            token['permissions'] = 'ALL'
        else:
            access_records = UserModuleAccess.objects.filter(user=user)
            for record in access_records:
                permissions[record.module_slug] = {
                    'can_view': record.can_view,
                    'can_create': record.can_create,
                    'can_edit': record.can_edit,
                    'can_delete': record.can_delete
                }
            token['permissions'] = permissions
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        token = self.get_token(self.user)
        data['permissions'] = token['permissions']
        data['role'] = self.user.role
        data['currency'] = token['currency']
        return data