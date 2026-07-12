"""Views for chat app."""
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.projects.models import Project
from .models import ChatSession, ChatMessage
from .serializers import ChatSessionSerializer, ChatMessageSerializer, SendMessageSerializer
from ai.watsonx_client import chat_with_project


class ChatSessionListView(generics.ListCreateAPIView):
    """List or create chat sessions for a project."""
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatSession.objects.filter(
            project__id=self.kwargs['pk'],
            project__user=self.request.user
        )

    def perform_create(self, serializer):
        project = Project.objects.get(id=self.kwargs['pk'], user=self.request.user)
        serializer.save(project=project)


class ChatMessagesView(generics.ListAPIView):
    """List messages in a chat session."""
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatMessage.objects.filter(
            session__id=self.kwargs['session_id'],
            session__project__user=self.request.user
        )


class SendMessageView(APIView):
    """Send a message to the AI and get a response."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk, session_id):
        try:
            session = ChatSession.objects.get(
                id=session_id,
                project__id=pk,
                project__user=request.user
            )
        except ChatSession.DoesNotExist:
            return Response({'error': 'Session not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_message = serializer.validated_data['message']

        # Save user message
        ChatMessage.objects.create(session=session, role='user', content=user_message)

        # Build chat history string
        recent_messages = session.messages.order_by('-created_at')[:10][::-1]
        history = '\n'.join(f"{m.role.title()}: {m.content}" for m in recent_messages[:-1])

        project = session.project
        analysis = getattr(project, 'analysis', None)

        # Get AI response
        from django.conf import settings as _s
        if getattr(_s, 'GROQ_API_KEY', '') != '':
            ai_response = chat_with_project(
                project_name=project.name,
                project_summary=analysis.summary if analysis else '',
                file_tree=project.file_tree if isinstance(project.file_tree, str) else '',
                language=project.language,
                framework=project.framework,
                chat_history=history,
                question=user_message,
            )
        else:
            ai_response = (
                f"**AI Chat requires watsonx.ai credentials.**\n\n"
                f"To enable full AI chat, set your `WATSONX_API_KEY` and `WATSONX_PROJECT_ID` "
                f"in `backend/.env`.\n\n"
                f"You asked: *{user_message}*\n\n"
                f"**Project:** {project.name} | **Language:** {project.language} | **Framework:** {project.framework}"
            )

        # Save assistant response
        assistant_msg = ChatMessage.objects.create(
            session=session, role='assistant', content=ai_response
        )

        return Response(ChatMessageSerializer(assistant_msg).data)
