"""URL patterns for projects app."""
from django.urls import path
from .views import (
    ProjectListView, ProjectDetailView,
    UploadProjectView, GitHubImportView, ProjectFilesView,
)

urlpatterns = [
    path('', ProjectListView.as_view(), name='project-list'),
    path('<uuid:pk>/', ProjectDetailView.as_view(), name='project-detail'),
    path('upload/', UploadProjectView.as_view(), name='project-upload'),
    path('github/', GitHubImportView.as_view(), name='project-github'),
    path('<uuid:pk>/files/', ProjectFilesView.as_view(), name='project-files'),
]
