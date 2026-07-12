"""Models for codereview app."""
from django.db import models
from apps.projects.models import Project
import uuid


class CodeReviewReport(models.Model):
    """Stores AI code review results for a project."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='code_review')
    issues = models.JSONField(default=list)
    refactoring_suggestions = models.JSONField(default=list)
    maintainability_score = models.FloatField(default=0)
    complexity_score = models.FloatField(default=0)
    overall_score = models.FloatField(default=0)
    summary = models.TextField(blank=True)
    top_improvements = models.JSONField(default=list)
    is_generated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'code_review_reports'

    def __str__(self):
        return f"Code Review: {self.project.name}"
