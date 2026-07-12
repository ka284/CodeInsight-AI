"""Models for security app."""
from django.db import models
from apps.projects.models import Project
import uuid


class SecurityReport(models.Model):
    """Stores security analysis results for a project."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='security_report')
    vulnerabilities = models.JSONField(default=list)
    overall_score = models.FloatField(default=0)
    critical_count = models.IntegerField(default=0)
    high_count = models.IntegerField(default=0)
    medium_count = models.IntegerField(default=0)
    low_count = models.IntegerField(default=0)
    summary = models.TextField(blank=True)
    is_generated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'security_reports'

    def __str__(self):
        return f"Security Report: {self.project.name}"
