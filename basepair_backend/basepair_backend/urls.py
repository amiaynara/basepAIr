from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include([
        path('samples/', include('apps.samples.urls')),
        path('modules/', include('apps.registry.urls.modules')),
        path('pipelines/', include('apps.registry.urls.pipelines')),
        path('analysis/', include('apps.analysis.urls')),
    ])),
]
