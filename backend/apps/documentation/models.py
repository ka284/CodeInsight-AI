"""Models for documentation app."""
from django.db import models
from apps.projects.models import Project
import uuid


class Documentation(models.Model):
    """Stores AI-generated documentation for a project."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='documentation')
    readme = models.TextField(blank=True)
    module_docs = models.JSONField(default=dict)
    api_docs = models.TextField(blank=True)
    function_docs = models.JSONField(default=dict)
    installation_guide = models.TextField(blank=True)
    is_generated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'documentation'

    def __str__(self):
        return f"Docs: {self.project.name}"
