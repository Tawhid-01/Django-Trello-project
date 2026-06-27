from rest_framework.routers import DefaultRouter
from django.urls import path, include

from .views import *

router = DefaultRouter()
router.register(r'lists', ListViewSet)

urlpatterns = router.urls

urlpatterns =urlpatterns+[
    path('lists/<int:list_id>/tasks/', ListTaskAPIView.as_view()),
]
