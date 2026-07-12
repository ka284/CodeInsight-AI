"""Serializers for projects app."""
from rest_framework import serializers
from .models import Project, ProjectFile


class ProjectFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectFile
        fields = ['id', 'path', 'name', 'extension', 'language', 'size_bytes', 'lines_of_code']


class ProjectSerializer(serializers.ModelSerializer):
    """Project list/detail serializer."""
    user_email = serializers.ReadOnlyField(source='user.email')
    files_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'name', 'description', 'source', 'github_url',
            'status', 'language', 'framework',
            'total_files', 'total_lines', 'total_classes', 'total_functions',
            'dependencies', 'file_tree',
            'health_score', 'documentation_score', 'security_score',
            'maintainability_score', 'complexity_score', 'ai_confidence_score',
            'user_email', 'files_count',
            'created_at', 'updated_at', 'analyzed_at',
        ]
        read_only_fields = [
            'id', 'status', 'language', 'framework',
            'total_files', 'total_lines', 'total_classes', 'total_functions',
            'health_score', 'documentation_score', 'security_score',
            'maintainability_score', 'complexity_score', 'ai_confidence_score',
            'created_at', 'updated_at', 'analyzed_at',
        ]

    def get_files_count(self, obj):
        return obj.files.count()


class UploadProjectSerializer(serializers.Serializer):
    """Serializer for ZIP file upload."""
    name = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True)
    zip_file = serializers.FileField()

    def validate_zip_file(self, value):
        if not value.name.endswith('.zip'):
            raise serializers.ValidationError("Only ZIP files are allowed.")
        max_size = 50 * 1024 * 1024  # 50MB
        if value.size > max_size:
            raise serializers.ValidationError("File size must be under 50MB.")
        return value


class GithubImportSerializer(serializers.Serializer):
    """Serializer for GitHub repository import."""
    name = serializers.CharField(max_length=255, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    github_url = serializers.URLField()

    def validate_github_url(self, value):
        if 'github.com' not in value:
            raise serializers.ValidationError("Must be a valid GitHub URL.")
        return value
