from rest_framework.viewsets import ModelViewSet
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from list.models import List
from .serializers import TaskSerializer
from .models import Task


class TaskViewSet(ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(list__board__owner=self.request.user)

    def perform_create(self, serializer):
        list_id = self.request.data.get('list')
        task_list = List.objects.filter(pk=list_id, board__owner=self.request.user).first()
        if task_list is None:
            raise PermissionDenied("List not found or you do not have access to it.")
        serializer.save(list=task_list)

    def perform_update(self, serializer):
        list_id = self.request.data.get('list')
        if list_id is not None:
            task_list = List.objects.filter(pk=list_id, board__owner=self.request.user).first()
            if task_list is None:
                raise PermissionDenied("Target list not found or you do not have access to it.")
            serializer.save(list=task_list)
        else:
            serializer.save()
