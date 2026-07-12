"""Views for projects app."""
import os
import zipfile
import shutil
from django.conf import settings
from django.utils import timezone
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Project, ProjectFile
from .serializers import (
    ProjectSerializer, UploadProjectSerializer,
    GithubImportSerializer, ProjectFileSerializer,
)
from utils.code_extractor import CodeExtractor
from utils.github_importer import GitHubImporter


class ProjectListView(generics.ListAPIView):
    """List all projects for the authenticated user."""
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ['name', 'description', 'language']
    ordering_fields = ['created_at', 'updated_at', 'name']

    def get_queryset(self):
        return Project.objects.filter(user=self.request.user)


class ProjectDetailView(generics.RetrieveDestroyAPIView):
    """Retrieve or delete a project."""
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(user=self.request.user)


class UploadProjectView(APIView):
    """Upload a ZIP project file."""
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = UploadProjectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        # Create project record
        project = Project.objects.create(
            user=request.user,
            name=data['name'],
            description=data.get('description', ''),
            source='upload',
            zip_file=data['zip_file'],
            status='extracting',
        )

        # Extract ZIP
        try:
            extractor = CodeExtractor()
            extract_path = extractor.extract_zip(
                project.zip_file.path,
                str(project.id)
            )
            project.extracted_path = extract_path
            project.status = 'pending'
            project.save()
        except Exception as e:
            project.status = 'failed'
            project.error_message = str(e)
            project.save()
            return Response(
                {'error': f'Failed to extract ZIP: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            ProjectSerializer(project).data,
            status=status.HTTP_201_CREATED
        )


class GitHubImportView(APIView):
    """Import a public GitHub repository."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = GithubImportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        github_url = data['github_url']
        # Derive name from URL if not provided
        name = data.get('name') or github_url.rstrip('/').split('/')[-1]

        project = Project.objects.create(
            user=request.user,
            name=name,
            description=data.get('description', ''),
            source='github',
            github_url=github_url,
            status='extracting',
        )

        try:
            importer = GitHubImporter()
            extract_path = importer.clone_repo(github_url, str(project.id))
            project.extracted_path = extract_path
            project.status = 'pending'
            project.save()
        except Exception as e:
            project.status = 'failed'
            project.error_message = str(e)
            project.save()
            return Response(
                {'error': f'Failed to import repository: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            ProjectSerializer(project).data,
            status=status.HTTP_201_CREATED
        )


class ProjectFilesView(generics.ListAPIView):
    """List files belonging to a project."""
    serializer_class = ProjectFileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        project_id = self.kwargs['pk']
        return ProjectFile.objects.filter(
            project__id=project_id,
            project__user=self.request.user
        )
