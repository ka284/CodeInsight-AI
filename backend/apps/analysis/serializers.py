"""Serializers for analysis app."""
from rest_framework import serializers
from .models import AnalysisResult


class AnalysisResultSerializer(serializers.ModelSerializer):
    project_name = serializers.ReadOnlyField(source='project.name')
    project_id = serializers.ReadOnlyField(source='project.id')

    class Meta:
        model = AnalysisResult
        fields = [
            'id', 'project_id', 'project_name',
            'language', 'framework', 'summary',
            'key_components', 'tech_stack', 'architecture_pattern',
            'created_at', 'updated_at',
        ]
