from rest_framework.routers import DefaultRouter
from apps.registry.views import ModuleViewSet

router = DefaultRouter()
router.register(r'', ModuleViewSet, basename='module')
urlpatterns = router.urls
