from django.contrib import admin
from .models import Project, ProjectFile


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'source', 'status', 'language', 'created_at']
    list_filter = ['status', 'source', 'language']
    search_fields = ['name', 'user__email']
    readonly_fields = ['id', 'created_at', 'updated_at', 'analyzed_at']


@admin.register(ProjectFile)
class ProjectFileAdmin(admin.ModelAdmin):
    list_display = ['path', 'project', 'language', 'lines_of_code']
    list_filter = ['language']
