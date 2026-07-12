"""Serializers for documentation app."""
from rest_framework import serializers
from .models import Documentation


class DocumentationSerializer(serializers.ModelSerializer):
    project_name = serializers.ReadOnlyField(source='project.name')

    class Meta:
        model = Documentation
        fields = [
            'id', 'project_name', 'readme', 'module_docs',
            'api_docs', 'function_docs', 'installation_guide',
            'is_generated', 'created_at', 'updated_at',
        ]
