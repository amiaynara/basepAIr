from rest_framework.routers import DefaultRouter
from .views import SampleViewSet

router = DefaultRouter()
router.register(r'', SampleViewSet, basename='sample')
urlpatterns = router.urls
