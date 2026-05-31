from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    UserTokenObtainPairView, change_password, check_user_exists,
    user_profile, shop_inventory, cart_handler, checkout, register_customer, get_customer_orders
)
from . import views

urlpatterns = [
    # Auth
    path('token/', UserTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('change-password/', change_password, name='change_password'),
    path('check-user/', check_user_exists, name='check_user'),
    path('profile/', user_profile, name='user_profile'),
    path('register/', register_customer, name='register_customer'),

    # Shop
    path('shop/', shop_inventory, name='shop_inventory'),
    path('cart/', cart_handler, name='cart_handler'),
    path('checkout/', checkout, name='checkout'),
    path('orders/', get_customer_orders, name='customer_orders'),

    # Modules
    path('<str:module_name>/', views.generic_module_view, name="generic-module-list"),
    path('<str:module_name>/<int:pk>/', views.generic_module_detail, name="generic-module-detail"),
]