"""URL patterns for analysis app."""
from django.urls import path
from .views import RunAnalysisView, AnalysisResultView

urlpatterns = [
    path('<uuid:pk>/run/', RunAnalysisView.as_view(), name='analysis-run'),
    path('<uuid:pk>/', AnalysisResultView.as_view(), name='analysis-result'),
]
