"""
PROJECT: SME Management System & E-commerce Storefront
LICENSE: Dual-Licensed (GPL-3.0 for Open Source / Proprietary for Commercial)
NOTICE: Commercial use requires a purchased license.
COPYRIGHT: (c) 2026 [Your Name/Company]
"""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db import transaction
from django.forms.models import model_to_dict
from django.shortcuts import get_object_or_404
from decimal import Decimal
from django.db.utils import IntegrityError
from .models import Inventory, Sales, Employee, User, UserModuleAccess, Supplier, Customer, Purchase, Ledger, Cart, \
    CartItem, Order
from .permissions import RBACPermission
from .serializers import (
    UserTokenObtainPairSerializer, CartSerializer,
    InventorySerializer, SalesSerializer, PurchaseSerializer,
    SupplierSerializer, CustomerSerializer, LedgerSerializer, EmployeeSerializer, OrderSerializer
)
from rest_framework_simplejwt.views import TokenObtainPairView

MODEL_MAPPING = {
    'inventory': Inventory,
    'sales': Sales,
    'employee': Employee,
    'supplier': Supplier,
    'customer': Customer,
    'purchase': Purchase,
    'ledger': Ledger,
}

SERIALIZER_MAPPING = {
    Inventory: InventorySerializer,
    Sales: SalesSerializer,
    Purchase: PurchaseSerializer,
    Supplier: SupplierSerializer,
    Customer: CustomerSerializer,
    Ledger: LedgerSerializer,
    Employee: EmployeeSerializer,
}


def get_serialized_data(item, model_class):
    Serializer = SERIALIZER_MAPPING.get(model_class)
    if Serializer:
        data = Serializer(item).data
    else:
        data = model_to_dict(item)
    if model_class == Employee:
        data = enrich_employee_data(data, item)
    elif hasattr(item, 'created_by') and item.created_by:
        data['created_by_username'] = item.created_by.username
    return data


class UserTokenObtainPairView(TokenObtainPairView):
    serializer_class = UserTokenObtainPairSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def check_user_exists(request):
    username_or_email = request.data.get('username', '').strip().lower()
    if not username_or_email: return Response({'exists': False})
    user = User.objects.filter(email=username_or_email).first()
    if not user: user = User.objects.filter(username__iexact=username_or_email).first()
    if not user: return Response({'exists': False})
    return Response({'exists': True, 'must_reset_password': user.must_reset_password})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    new_password = request.data.get('new_password')
    if not new_password: return Response({'error': 'New password is required'}, status=400)
    user = request.user
    user.set_password(new_password)
    user.must_reset_password = False
    user.save()
    return Response({'message': 'Password updated successfully'})


@api_view(['POST'])
@permission_classes([AllowAny])
def register_customer(request):
    data = request.data
    email = data.get('email', '').strip().lower()
    name = data.get('name')
    if not email or not name: return Response({'error': 'Name and Email are required'}, status=400)
    if User.objects.filter(username=email).exists(): return Response({'error': 'User with this email already exists'},
                                                                     status=400)
    try:
        with transaction.atomic():
            new_user = User.objects.create_user(username=email, email=email, password=email, role='CUSTOMER',
                                                must_reset_password=True)
            Customer.objects.create(user=new_user, name=name, email=email, phone=data.get('phone', ''),
                                    address=data.get('address', ''), created_by=new_user)
            return Response({'message': 'Registration successful. Please login.'})
    except Exception as e:
        return Response({'error': str(e)}, status=400)


@api_view(['GET'])
@permission_classes([AllowAny])
def shop_inventory(request):
    items = Inventory.objects.filter(stockQty__gt=0)
    serializer = InventorySerializer(items, many=True)
    return Response(serializer.data)


@api_view(['GET', 'POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_handler(request):
    user = request.user
    try:
        customer = user.customer_profile
    except Customer.DoesNotExist:
        return Response({'error': 'User is not a registered customer'}, status=400)
    cart, created = Cart.objects.get_or_create(customer=customer)
    if request.method == 'GET': return Response(CartSerializer(cart).data)
    if request.method == 'POST':
        product_id = request.data.get('product_id')
        qty = int(request.data.get('quantity', 1))
        product = get_object_or_404(Inventory, id=product_id)
        if product.stockQty < qty: return Response({'error': 'Not enough stock'}, status=400)
        cart_item, created = CartItem.objects.get_or_create(cart=cart, product=product)
        if not created:
            cart_item.quantity += qty
        else:
            cart_item.quantity = qty
        cart_item.save()
        return Response({'message': 'Item added to cart'})
    if request.method == 'DELETE':
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'})


# --- ORDER HISTORY ---
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customer_orders(request):
    user = request.user
    try:
        customer = user.customer_profile
        orders = Order.objects.filter(customer=customer).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True).data)
    except Customer.DoesNotExist:
        return Response({'error': 'Not a customer'}, status=400)


# --- CHECKOUT ---
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout(request):
    user = request.user
    try:
        customer = user.customer_profile
    except Customer.DoesNotExist:
        return Response({'error': 'User is not a customer'}, status=400)
    cart = get_object_or_404(Cart, customer=customer)
    cart_items = cart.items.all()
    if not cart_items.exists(): return Response({'error': 'Cart is empty'}, status=400)
    try:
        with transaction.atomic():
            total_invoice_amount = Decimal(0)
            order = Order.objects.create(customer=customer, created_by=user)

            for item in cart_items:
                product = item.product
                if product.stockQty < item.quantity: raise Exception(f"Insufficient stock for {product.name}")
                line_total = product.sellingPrice * item.quantity
                total_invoice_amount += line_total

                Sales.objects.create(
                    order=order,
                    created_by=user, customer=customer, customerName=customer.name,
                    inventory_item=product, product=product.name,
                    quantity=item.quantity, unitPrice=product.sellingPrice, totalAmount=line_total
                )
                product.stockQty -= item.quantity
                product.save()

            order.total_amount = total_invoice_amount
            order.save()

            Ledger.objects.create(
                created_by=user,
                description=f"Invoice #{order.id} - {customer.name}",
                debit=0, credit=total_invoice_amount,
                related_customer=customer, related_order=order,
                entity_type='CUSTOMER', related_entity_name=customer.name
            )
            cart_items.delete()
            return Response({'message': 'Order placed successfully!', 'total': total_invoice_amount})
    except Exception as e:
        return Response({'error': str(e)}, status=400)


def enrich_employee_data(employee_dict, employee_obj):
    if not employee_obj.user: return employee_dict
    employee_dict['email'] = employee_obj.user.email
    employee_dict['must_reset_password'] = employee_obj.user.must_reset_password
    perms = {}
    access_records = UserModuleAccess.objects.filter(user=employee_obj.user)
    for record in access_records:
        perms[record.module_slug] = {'can_view': record.can_view, 'can_create': record.can_create,
                                     'can_edit': record.can_edit, 'can_delete': record.can_delete}
    employee_dict['permissions'] = perms
    return employee_dict


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated, RBACPermission])
def generic_module_view(request, module_name):
    model_class = MODEL_MAPPING.get(module_name.lower())
    if not model_class: return Response({'error': 'Module not found'}, status=404)

    if request.method == 'GET':
        if model_class == Ledger:
            queryset = model_class.objects.all().order_by('-created_at')
            entity_type = request.query_params.get('type')
            if entity_type: queryset = queryset.filter(entity_type=entity_type.upper())
            items = queryset
        else:
            if request.user.role in ['SUPER_ADMIN', 'ADMIN']:
                items = model_class.objects.all()
            else:
                items = model_class.objects.filter(created_by=request.user)

        data = []
        for item in items:
            data.append(get_serialized_data(item, model_class))
        return Response(data)

    if request.method == 'POST':
        data = request.data.copy()
        if 'image' in data and (data['image'] == '' or data['image'] == 'null'): del data['image']

        try:
            with transaction.atomic():
                if model_class == Inventory:
                    name = data.get('name')
                    if Inventory.objects.filter(name__iexact=name).exists():
                        return Response({'error': f'Item "{name}" already exists.'}, status=400)
                    new_item = model_class.objects.create(created_by=request.user, **data)
                    return Response(get_serialized_data(new_item, model_class))

                if model_class == Purchase:
                    product_name = data.get('product')
                    qty = int(data.get('quantity', 0))
                    cost = Decimal(data.get('unitCost', 0))
                    supplier = data.get('supplierName', 'Unknown')
                    total = qty * cost
                    data['totalCost'] = total
                    inventory_item = Inventory.objects.filter(name__iexact=product_name).first()
                    if inventory_item:
                        inventory_item.stockQty += qty
                        inventory_item.save()
                    else:
                        Inventory.objects.create(name=product_name, stockQty=qty, costPrice=cost, profit=0,
                                                 created_by=request.user)

                    Ledger.objects.create(created_by=request.user, description=f"Purchase: {qty}x {product_name}",
                                          debit=total, credit=0, related_entity_name=supplier, entity_type='SUPPLIER')
                    new_item = model_class.objects.create(created_by=request.user, **data)
                    return Response(get_serialized_data(new_item, model_class))

                elif model_class == Sales:
                    product_name = data.get('product')
                    qty = int(data.get('quantity', 0))
                    price = Decimal(data.get('unitPrice', 0))
                    customer = data.get('customerName', 'Unknown')
                    total = qty * price
                    data['totalAmount'] = total
                    inventory_item = Inventory.objects.filter(name__iexact=product_name).first()
                    if not inventory_item: return Response({'error': f'Product not found'}, status=400)
                    if inventory_item.stockQty < qty: return Response({'error': f'Insufficient stock.'}, status=400)
                    inventory_item.stockQty -= qty
                    inventory_item.save()
                    Ledger.objects.create(created_by=request.user, description=f"Sale: {qty}x {product_name}", debit=0,
                                          credit=total, related_entity_name=customer, entity_type='CUSTOMER')
                    new_item = model_class.objects.create(created_by=request.user, **data)
                    return Response(get_serialized_data(new_item, model_class))

                elif model_class == Employee:
                    email = data.pop('email', None)
                    role = data.pop('role', 'POC')
                    permissions = data.pop('permissions', {})
                    if not email: return Response({'error': 'Email required'}, status=400)
                    if User.objects.filter(username=email).exists(): return Response({'error': 'Email taken'},
                                                                                     status=400)
                    new_user = User.objects.create_user(username=email, email=email, password=email, role=role,
                                                        must_reset_password=True, created_by=request.user)
                    new_item = Employee.objects.create(created_by=request.user, user=new_user, role=role, **data)
                    if role != 'ADMIN':
                        for mod, perms in permissions.items():
                            UserModuleAccess.objects.create(user=new_user, module_slug=mod, can_view=perms.get('view'),
                                                            can_create=perms.get('create'), can_edit=perms.get('edit'),
                                                            can_delete=perms.get('delete'))
                    return Response(get_serialized_data(new_item, model_class))

                elif model_class == Customer:
                    email = data.get('email')
                    if email and not User.objects.filter(username=email).exists():
                        new_user = User.objects.create_user(username=email, email=email, password=email,
                                                            role='CUSTOMER', must_reset_password=True,
                                                            created_by=request.user)
                        new_item = Customer.objects.create(created_by=request.user, user=new_user, **data)
                        return Response(get_serialized_data(new_item, model_class))

                new_item = model_class.objects.create(created_by=request.user, **data)
                return Response(get_serialized_data(new_item, model_class))

        except IntegrityError as e:
            if 'unique constraint' in str(e).lower(): return Response({'error': 'Duplicate entry.'}, status=400)
            return Response({'error': 'Database Integrity Error'}, status=400)
        except Exception as e:
            return Response({'error': str(e)}, status=400)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated, RBACPermission])
def generic_module_detail(request, module_name, pk):
    model_class = MODEL_MAPPING.get(module_name.lower())
    if not model_class: return Response({'error': 'Module not found'}, status=404)
    item = get_object_or_404(model_class, pk=pk)

    if request.method == 'GET':
        return Response(get_serialized_data(item, model_class))

    if request.method == 'PUT':
        data = request.data.copy()
        if 'image' in data and (data['image'] == '' or data['image'] == 'null'): del data['image']
        try:
            with transaction.atomic():
                if module_name.lower() == 'employee':
                    email = data.pop('email', None)
                    role = data.get('role', None)
                    permissions = data.pop('permissions', {})
                    reset_login = data.pop('reset_login', False)
                    if item.user:
                        if email and email != item.user.email:
                            item.user.username = email
                            item.user.email = email
                        if role: item.user.role = role
                        if reset_login:
                            item.user.set_password(item.user.email)
                            item.user.must_reset_password = True
                        item.user.save()
                        if role != 'ADMIN':
                            UserModuleAccess.objects.filter(user=item.user).delete()
                            for mod_slug, perms in permissions.items():
                                UserModuleAccess.objects.create(user=item.user, module_slug=mod_slug,
                                                                can_view=perms.get('view'),
                                                                can_create=perms.get('create'),
                                                                can_edit=perms.get('edit'),
                                                                can_delete=perms.get('delete'))

                elif module_name.lower() == 'customer':
                    email = data.get('email', None)
                    reset_login = data.pop('reset_login', False)
                    if item.user:
                        if email and email != item.user.email:
                            if User.objects.filter(username=email).exclude(id=item.user.id).exists(): return Response(
                                {'error': 'Email taken'}, status=400)
                            item.user.username = email
                            item.user.email = email
                        if reset_login:
                            item.user.set_password(item.user.email)
                            item.user.must_reset_password = True
                        item.user.save()

                for key, value in data.items():
                    if key not in ['id', 'created_at', 'created_by', 'user']: setattr(item, key, value)
                item.save()
                return Response(get_serialized_data(item, model_class))
        except Exception as e:
            return Response({'error': str(e)}, status=400)

    if request.method == 'DELETE':
        if (module_name.lower() == 'employee' or module_name.lower() == 'customer') and item.user: item.user.delete()
        item.delete()
        return Response({'message': 'Deleted successfully'})


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user
    if request.method == 'GET':
        return Response({
            'id': user.id, 'username': user.username, 'email': user.email,
            'first_name': user.first_name, 'last_name': user.last_name, 'role': user.role,
            'currency_symbol': user.currency_symbol
        })
    if request.method == 'PUT':
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)

        # Only Admins can set Global Currency
        if user.role in ['ADMIN', 'SUPER_ADMIN']:
            user.currency_symbol = request.data.get('currency_symbol', user.currency_symbol)

        user.save()
        return Response({'message': 'Updated'})