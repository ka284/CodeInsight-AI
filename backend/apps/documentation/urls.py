"""URL patterns for documentation app."""
from django.urls import path
from .views import GenerateDocumentationView, DocumentationDetailView, DocumentationPDFView

urlpatterns = [
    path('<uuid:pk>/generate/', GenerateDocumentationView.as_view(), name='docs-generate'),
    path('<uuid:pk>/', DocumentationDetailView.as_view(), name='docs-detail'),
    path('<uuid:pk>/pdf/', DocumentationPDFView.as_view(), name='docs-pdf'),
]
