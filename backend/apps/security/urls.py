"""URL patterns for security app."""
from django.urls import path
from .views import RunSecurityScanView, SecurityReportDetailView, SecurityReportPDFView

urlpatterns = [
    path('<uuid:pk>/scan/', RunSecurityScanView.as_view(), name='security-scan'),
    path('<uuid:pk>/report/', SecurityReportDetailView.as_view(), name='security-report'),
    path('<uuid:pk>/report/pdf/', SecurityReportPDFView.as_view(), name='security-report-pdf'),
]
