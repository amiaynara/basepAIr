from rest_framework.routers import DefaultRouter
from apps.registry.views import PipelineViewSet

router = DefaultRouter()
router.register(r'', PipelineViewSet, basename='pipeline')
urlpatterns = router.urls
