"""Serializers for security app."""
from rest_framework import serializers
from .models import SecurityReport


class SecurityReportSerializer(serializers.ModelSerializer):
    project_name = serializers.ReadOnlyField(source='project.name')

    class Meta:
        model = SecurityReport
        fields = [
            'id', 'project_name', 'vulnerabilities',
            'overall_score', 'critical_count', 'high_count',
            'medium_count', 'low_count', 'summary',
            'is_generated', 'created_at', 'updated_at',
        ]
