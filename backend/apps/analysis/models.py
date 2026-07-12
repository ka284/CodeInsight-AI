"""Models for analysis app."""
from django.db import models
from apps.projects.models import Project
import uuid


class AnalysisResult(models.Model):
    """Stores AI analysis results for a project."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='analysis')
    language = models.CharField(max_length=50, blank=True)
    framework = models.CharField(max_length=100, blank=True)
    summary = models.TextField(blank=True)
    key_components = models.JSONField(default=list)
    tech_stack = models.JSONField(default=list)
    architecture_pattern = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'analysis_results'

    def __str__(self):
        return f"Analysis: {self.project.name}"
