"""WSGI config for CodeInsight AI project."""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'codeinsight.settings')
application = get_wsgi_application()
