"""URL patterns for chat app."""
from django.urls import path
from .views import ChatSessionListView, ChatMessagesView, SendMessageView

urlpatterns = [
    path('<uuid:pk>/sessions/', ChatSessionListView.as_view(), name='chat-sessions'),
    path('<uuid:pk>/sessions/<uuid:session_id>/messages/', ChatMessagesView.as_view(), name='chat-messages'),
    path('<uuid:pk>/sessions/<uuid:session_id>/send/', SendMessageView.as_view(), name='chat-send'),
]
