"""
URL Configuration for CodeInsight AI
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/projects/', include('apps.projects.urls')),
    path('api/analysis/', include('apps.analysis.urls')),
    path('api/documentation/', include('apps.documentation.urls')),
    path('api/chat/', include('apps.chat.urls')),
    path('api/security/', include('apps.security.urls')),
    path('api/codereview/', include('apps.codereview.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
