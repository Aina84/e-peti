from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, CategoryViewSet, PetitionViewSet, NotificationViewSet
from .auth_views import (
    login_view,
    register_view,
    me_view,
    logout_view,
    refresh_token_view,
    forgot_password_view,
)

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'categories', CategoryViewSet)
router.register(r'petitions', PetitionViewSet)
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('auth/login/', login_view, name='login'),
    path('auth/register/', register_view, name='register'),
    path('auth/forgot-password/', forgot_password_view, name='forgot-password'),
    path('auth/me/', me_view, name='me'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/token/refresh/', refresh_token_view, name='refresh'),
    path('', include(router.urls)),
]
