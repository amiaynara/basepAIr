from rest_framework import viewsets, filters
from rest_framework.permissions import AllowAny

from .models import Module, Pipeline
from .serializers import ModuleSerializer, PipelineSerializer


class ModuleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Module.objects.prefetch_related('parameters', 'pipeline_steps').all()
    serializer_class = ModuleSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description', 'category', 'tool_name']


class PipelineViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pipeline.objects.prefetch_related('steps__module').all()
    serializer_class = PipelineSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description', 'maintainer']
