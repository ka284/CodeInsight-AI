"""Models for projects app."""
from django.db import models
from django.conf import settings
import uuid


class Project(models.Model):
    """Represents an uploaded or imported software project."""

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('extracting', 'Extracting'),
        ('analyzing', 'Analyzing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    SOURCE_CHOICES = [
        ('upload', 'ZIP Upload'),
        ('github', 'GitHub Import'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects'
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='upload')
    github_url = models.URLField(blank=True)
    zip_file = models.FileField(upload_to='uploads/', null=True, blank=True)
    extracted_path = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    error_message = models.TextField(blank=True)

    # Analysis metadata
    language = models.CharField(max_length=50, blank=True)
    framework = models.CharField(max_length=100, blank=True)
    total_files = models.IntegerField(default=0)
    total_lines = models.IntegerField(default=0)
    total_classes = models.IntegerField(default=0)
    total_functions = models.IntegerField(default=0)
    dependencies = models.JSONField(default=list)
    file_tree = models.JSONField(default=dict)

    # Scores (0-100)
    health_score = models.FloatField(null=True, blank=True)
    documentation_score = models.FloatField(null=True, blank=True)
    security_score = models.FloatField(null=True, blank=True)
    maintainability_score = models.FloatField(null=True, blank=True)
    complexity_score = models.FloatField(null=True, blank=True)
    ai_confidence_score = models.FloatField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    analyzed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'projects'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.user.email})"

    @property
    def is_analyzed(self):
        return self.status == 'completed'


class ProjectFile(models.Model):
    """Represents an individual file within a project."""
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='files')
    path = models.CharField(max_length=1000)
    name = models.CharField(max_length=255)
    extension = models.CharField(max_length=20)
    language = models.CharField(max_length=50, blank=True)
    size_bytes = models.IntegerField(default=0)
    lines_of_code = models.IntegerField(default=0)
    content_preview = models.TextField(blank=True)  # First 500 chars

    class Meta:
        db_table = 'project_files'
        ordering = ['path']

    def __str__(self):
        return self.path
