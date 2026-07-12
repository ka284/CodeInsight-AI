from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'username', 'full_name', 'is_active', 'created_at']
    search_fields = ['email', 'username', 'first_name', 'last_name']
    list_filter = ['is_active', 'is_staff']
