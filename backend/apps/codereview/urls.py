"""URL patterns for codereview app."""
from django.urls import path
from .views import RunCodeReviewView, CodeReviewDetailView, CodeReviewPDFView

urlpatterns = [
    path('<uuid:pk>/run/', RunCodeReviewView.as_view(), name='codereview-run'),
    path('<uuid:pk>/report/', CodeReviewDetailView.as_view(), name='codereview-report'),
    path('<uuid:pk>/report/pdf/', CodeReviewPDFView.as_view(), name='codereview-report-pdf'),
]
