"""Serializers for codereview app."""
from rest_framework import serializers
from .models import CodeReviewReport


class CodeReviewReportSerializer(serializers.ModelSerializer):
    project_name = serializers.ReadOnlyField(source='project.name')

    class Meta:
        model = CodeReviewReport
        fields = [
            'id', 'project_name', 'issues', 'refactoring_suggestions',
            'maintainability_score', 'complexity_score', 'overall_score',
            'summary', 'top_improvements', 'is_generated',
            'created_at', 'updated_at',
        ]
